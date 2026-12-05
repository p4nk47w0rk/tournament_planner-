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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Nicht authentifiziert");
  }

  const token = await GuestTokenService.generateToken(slug);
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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Nicht authentifiziert");
  }

  // Hole existierenden Token
  const { data: tokens } = await supabase
    .from("tournament_guest_tokens")
    .select("*")
    .eq("tournament_slug", slug);

  if (!tokens || tokens.length === 0) {
    // Erstelle erst einen Token, dann archiviere ihn
    const newToken = await GuestTokenService.generateToken(slug);
    await GuestTokenService.archiveToken(newToken.token);
  } else {
    // Archiviere existierenden Token
    await GuestTokenService.archiveToken(tokens[0].token);
  }

  revalidatePath(`/turnier/${slug}`);
}
