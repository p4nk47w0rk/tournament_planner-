/**
 * Guest View Route — /g/[token]
 *
 * Server Component, das den Token validiert, OG-Tags dynamisch setzt
 * und die Gast-View rendert. Keine Navigation, kein Schnickschnack —
 * nur die essentiellen Turnierinfos, mobil-optimiert.
 *
 * T03: Guest-View Route mit OG-Tags
 * T06: Archiv-Zustand + Finale-Zusammenfassung
 */

import { notFound } from "next/navigation";
import {
  GuestTokenService,
  type SupabaseClient,
} from "@/lib/services/guest-token-service";
import { createAdminClient } from "@/lib/supabase/server";
import {
  TOURNAMENT_METADATA,
  TOURNAMENT_SLUGS,
} from "@/lib/tournament-context";
import type { Metadata } from "next";
import GuestViewClient from "./client";

interface PageProps {
  params: Promise<{ token: string }>;
}

/**
 * Dynamische OG-Tags basierend auf dem Tournament.
 * Defensiv: Falls DB-Tabelle noch nicht existiert,
 * gibt es ein sicheres Fallback.
 */

interface TokenInfo {
  tournamentSlug: string | undefined;
  isArchived: boolean;
}

function fetchTokenInfo(token: string) {
  return (async () => {
    try {
      const supabase = createAdminClient();
      const guestToken = await GuestTokenService.getTokenByToken(
        token,
        supabase as unknown as SupabaseClient
      );
      const tournamentSlug = guestToken?.tournamentSlug;

      if (tournamentSlug) {
        const isArchived = await GuestTokenService.isTokenArchived(
          token,
          supabase as unknown as SupabaseClient
        );
        return { tournamentSlug, isArchived } as TokenInfo;
      }
    } catch {
      // Table existiert noch nicht oder DB-Zugriff fehlgeschlagen
    }
    return { tournamentSlug: undefined, isArchived: false } as TokenInfo;
  })();
}

function getFallbackMetadata() {
  return {
    title: "Gast-View — Turnier nicht gefunden",
    description: "Das Turnier wurde nicht gefunden oder der Link ist ungültig.",
  };
}

function buildTitle(name: string, isArchived: boolean) {
  return isArchived ? `${name} — Ergebnisse` : `${name} — Live Ergebnisse`;
}

function buildDescription(isArchived: boolean) {
  return isArchived
    ? "Finale Ergebnisse und Endtabelle"
    : "Spielplan, Ergebnisse & Tabellenstand in Echtzeit";
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { token } = await params;
  const { tournamentSlug, isArchived } = await fetchTokenInfo(token);

  const key = tournamentSlug as keyof typeof TOURNAMENT_METADATA;
  const tournament = TOURNAMENT_METADATA[key];

  if (!tournamentSlug || !tournament) {
    return getFallbackMetadata();
  }

  const title = buildTitle(tournament.name, isArchived);
  const description = buildDescription(isArchived);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

/**
 * Server Component: Validiert Token, prüft Archiv-Status, rendert GuestViewClient.
 * Defensiv: Falls DB-Tabelle noch nicht existiert (Migration pending),
 * wird eine harmlose "nicht gefunden"-Seite gerendert statt 500er.
 */
export default async function GuestViewPage({ params }: PageProps) {
  const { token } = await params;

  let guestToken: Awaited<
    ReturnType<typeof GuestTokenService.getTokenByToken>
  > = null;
  let isArchived = false;

  try {
    const supabase = createAdminClient();
    guestToken = await GuestTokenService.getTokenByToken(
      token,
      supabase as unknown as SupabaseClient
    );
    if (guestToken) {
      isArchived = await GuestTokenService.isTokenArchived(
        token,
        supabase as unknown as SupabaseClient
      );
    }
  } catch {
    // Table existiert noch nicht oder DB-Zugriff fehlgeschlagen
    // → harmlose "nicht gefunden"-Seite
  }

  if (!guestToken) {
    return notFound();
  }

  const tournamentSlug =
    guestToken.tournamentSlug as (typeof TOURNAMENT_SLUGS)[number];
  const tournament = TOURNAMENT_METADATA[tournamentSlug];

  if (!tournament) {
    return notFound();
  }

  return <GuestViewClient slug={tournamentSlug} isArchived={isArchived} />;
}
