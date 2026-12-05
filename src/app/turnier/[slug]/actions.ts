/**
 * Tournament Actions (Server Actions)
 *
 * Server Actions für Turnier-Verwaltung:
 * - Gast-Token generieren/rotieren
 * - Turnier archivieren
 */

"use server";

import { revalidatePath } from "next/cache";
import { GuestTokenService } from "@/lib/services/guest-token-service";
import { createClient } from "@/lib/supabase/server";

/**
 * Generiert oder rotiert einen Gast-Token.
 * Gibt { token, url } zurück.
 */
export async function generateGuestToken(slug: string) {
  // Server-Client mit Cookie-Auth — funktioniert mit RLS via Anon Key
  const supabase = await createClient();
  const token = await GuestTokenService.generateToken(slug, supabase);
  revalidatePath(`/turnier/${slug}`);

  return {
    token: token.token,
    url: `/g/${token.token}`,
  };
}

/**
 * Archiviert ein Turnier.
 * Setzt archived_at auf den aktuellen Token und löst Cache neu aus.
 */
export async function archiveTournament(slug: string) {
  const supabase = await createClient();

  // Hole existierenden Token
  const { data: tokens } = await supabase
    .from("tournament_guest_tokens")
    .select("*")
    .eq("tournament_slug", slug);

  if (!tokens || tokens.length === 0) {
    // Erstelle erst einen Token, dann archiviere ihn
    const newToken = await GuestTokenService.generateToken(slug, supabase);
    await GuestTokenService.archiveToken(newToken.token, supabase);
  } else {
    // Archiviere existierenden Token
    await GuestTokenService.archiveToken(tokens[0].token, supabase);
  }

  revalidatePath(`/turnier/${slug}`);
}
