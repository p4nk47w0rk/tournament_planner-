/**
 * GuestTokenService
 *
 * Service für Gast-Token: Generieren, Rotieren, Validieren.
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
 * Prüft ob ein Token abgelaufen ist (>24h alt oder nach Turnierende erstellt).
 */
function isTokenExpired(
  createdAt: string,
  tournamentEndDate: string | null
): boolean {
  const created = new Date(createdAt).getTime();
  const now = Date.now();
  const ageMs = now - created;

  // 24 Stunden in ms
  const maxAgeMs = 24 * 60 * 60 * 1000;

  if (ageMs > maxAgeMs) return true;

  // Auch gegen Turnier-Ende prüfen
  if (tournamentEndDate) {
    const endDate = new Date(tournamentEndDate).getTime();
    if (created > endDate) return true;
  }

  return false;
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
   * Validiert ob ein Token existiert und gültig ist (nicht älter als 24h).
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

      return !isTokenExpired(data.created_at, null);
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
  } | null> {
    if (!isValidFormat(token)) return null;

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("tournament_guest_tokens")
        .select("token, tournament_slug")
        .eq("token", token)
        .single();

      if (error || !data) return null;

      return {
        token: data.token,
        tournamentSlug: data.tournament_slug,
      };
    } catch {
      return null;
    }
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
    };
  }
}
