/**
 * GuestTokenService
 *
 * Service für Gast-Token: Generieren, Rotieren, Validieren, Archivieren.
 * Kapselt alle DB-Zugriffe auf die tournament_guest_tokens Tabelle.
 */

import { createClient } from "@/lib/supabase/client";
import type { GuestToken, GuestTokenDbRow } from "@/lib/types";

/**
 * Generiert einen 16-stelligen hex-String Token.
 */
function generateTokenString(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Prüft ob ein Token-Format valide ist (16 hex chars).
 */
function isValidFormat(token: string): boolean {
  return /^[0-9a-f]{16}$/.test(token);
}

/**
 * Prüft ob ein Token abgelaufen ist (>24h alt).
 */
function isTokenExpiredByAge(createdAt: string): boolean {
  const created = new Date(createdAt).getTime();
  const now = Date.now();
  const ageMs = now - created;

  // 24 Stunden in ms
  const maxAgeMs = 24 * 60 * 60 * 1000;

  return ageMs > maxAgeMs;
}

export class GuestTokenService {
  /**
   * Insert einen Token in die DB — helper für generateToken.
   */
  private static async insertToken(
    token: string,
    slug: string
  ): Promise<{ data: GuestTokenDbRow | null; error: unknown }> {
    const supabase = createClient();
    return supabase
      .from("tournament_guest_tokens")
      .insert([{ token, tournament_slug: slug }])
      .select()
      .single();
  }

  /**
   * Generiert einen neuen Gast-Token für ein Turnier.
   * Bei UNIQUE-Verletzung (Kollision) wird automatisch neu generiert.
   */
  static async generateToken(slug: string): Promise<GuestToken> {
    let retries = 0;
    const maxRetries = 10;

    do {
      const token = generateTokenString();
      const { data, error } = await this.insertToken(token, slug);

      if (error) {
        if ((error as { code?: string }).code === "23505") {
          retries++;
          continue;
        }
        throw error;
      }

      if (!data) throw new Error("Token insertion returned no data");
      return this.mapToGuestToken(data);
    } while (retries < maxRetries);

    throw new Error("Failed to generate unique token after max retries");
  }

  /**
   * Rotiert einen bestehenden Token für ein Turnier.
   * Generiert neuen Token, alter bleibt bestehen.
   */
  static async rotateToken(slug: string): Promise<GuestToken> {
    const supabase = createClient();

    // Finde existierenden Token
    const { data: existing, error: findError } = await supabase
      .from("tournament_guest_tokens")
      .select("*")
      .eq("tournament_slug", slug);

    if (findError) throw findError;
    if (!existing || existing.length === 0) {
      throw new Error("No existing token found");
    }

    return this.generateToken(slug);
  }

  /**
   * Validiert ob ein Token existiert, gültig ist und nicht archiviert wurde.
   */
  static async validateToken(token: string): Promise<boolean> {
    if (!isValidFormat(token)) return false;

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("tournament_guest_tokens")
        .select("*")
        .eq("token", token)
        .single();

      if (error || !data) return false;

      // Archiviert → ungültig
      if (data.archived_at) return false;

      return !isTokenExpiredByAge(data.created_at);
    } catch {
      return false;
    }
  }

  /**
   * Gibt Token + zugehöriges Tournament-Slug zurück (für Gast-View).
   */
  static async getTokenByToken(token: string): Promise<{
    token: string;
    tournamentSlug: string;
    archivedAt: string | null;
  } | null> {
    if (!isValidFormat(token)) return null;

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("tournament_guest_tokens")
        .select("token, tournament_slug, archived_at")
        .eq("token", token)
        .single();

      if (error || !data) return null;

      return {
        token: data.token,
        tournamentSlug: data.tournament_slug,
        archivedAt: data.archived_at,
      };
    } catch {
      return null;
    }
  }

  /**
   * Prüft ob ein Token archiviert oder abgelaufen ist.
   */
  static async isTokenExpired(token: string): Promise<boolean> {
    if (!isValidFormat(token)) return true;

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("tournament_guest_tokens")
        .select("*")
        .eq("token", token)
        .single();

      if (error || !data) return true;

      // Archiviert → als "abgelaufen" betrachten
      if (data.archived_at) return true;

      return isTokenExpiredByAge(data.created_at);
    } catch {
      return true;
    }
  }

  /**
   * Archiviert einen Token (setzt archived_at).
   * Nach Archivierung zeigt die Guest-View die Finale-Zusammenfassung.
   */
  static async archiveToken(token: string): Promise<void> {
    if (!isValidFormat(token)) {
      throw new Error("Ungültiges Token-Format");
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("tournament_guest_tokens")
      .update({ archived_at: new Date().toISOString() })
      .eq("token", token);

    if (error) throw error;
  }

  /**
   * Map Supabase DB row to GuestToken interface — pure function
   */
  static mapToGuestToken(row: GuestTokenDbRow): GuestToken {
    return {
      id: row.id,
      token: row.token,
      tournamentSlug: row.tournament_slug,
      createdAt: row.created_at,
      archivedAt: row.archived_at,
    };
  }
}
