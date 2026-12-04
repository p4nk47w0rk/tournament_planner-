/**
 * Helper: getGuestViewData
 *
 * Datenbeschaffung für die Guest-View Route `/g/[token]`.
 * Separat vom Route-Stack, damit leicht testbar.
 */

import type { Match } from "@/lib/types";
import { GuestTokenService } from "@/lib/services/guest-token-service";
import { MatchService } from "@/lib/services/match-service";

export type GuestViewData =
  | { status: "ok"; token: string; tournamentSlug: string; matches: Match[] }
  | { status: "archived"; token: string; tournamentSlug: string }
  | { status: "expired"; token: string; tournamentSlug: string }
  | { status: "error"; message: string };

/**
 * Beschafft Daten für die Guest-View.
 * - Validiert Token
 * - Falls gültig: lädt Matches
 * - Falls archiviert: gibt archived zurück (Finale-Zusammenfassung)
 * - Falls abgelaufen: gibt expired zurück
 * - Falls ungültig: gibt error zurück
 */
export async function getGuestViewData(token: string): Promise<GuestViewData> {
  // 1. Token validieren
  const isValid = await GuestTokenService.validateToken(token);
  if (!isValid) {
    // Prüfen ob Token existiert aber abgelaufen/archiviert ist
    const existing = await GuestTokenService.getTokenByToken(token);
    if (existing) {
      // Archiviert → Finale-Zusammenfassung
      if (existing.archivedAt) {
        return {
          status: "archived",
          token,
          tournamentSlug: existing.tournamentSlug,
        };
      }
      return {
        status: "expired",
        token,
        tournamentSlug: existing.tournamentSlug,
      };
    }
    return { status: "error", message: "Turnier nicht gefunden" };
  }

  // 2. Token + Slug holen
  const tokenData = await GuestTokenService.getTokenByToken(token);
  if (!tokenData) {
    return { status: "error", message: "Turnier nicht gefunden" };
  }

  // 3. Matches laden
  const matches = await MatchService.getAllMatches();

  return {
    status: "ok",
    token: tokenData.token,
    tournamentSlug: tokenData.tournamentSlug,
    matches,
  };
}
