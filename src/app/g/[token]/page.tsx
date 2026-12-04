/**
 * Guest-View Route — /g/[token]
 *
 * Öffentlicher Gast-Zugang zu einem Turnier.
 * Server Component mit dynamischen OG-Tags + Client Component.
 */

import { type Metadata } from "next";
import type { Match } from "@/lib/types";
import { getGuestViewData, type GuestViewData } from "../_guest-view-data";
import GuestViewClient from "./client";

// ============================================
// Dynamic OG-Tags
// ============================================

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const data = await getGuestViewData(token);

  if (data.status === "ok") {
    return {
      title: `${data.tournamentSlug} — Live Ergebnisse`,
      description: "Spielplan, Ergebnisse & Tabellenstand in Echtzeit",
      openGraph: {
        title: `${data.tournamentSlug} — Live Ergebnisse`,
        description: "Spielplan, Ergebnisse & Tabellenstand in Echtzeit",
        type: "website",
      },
    };
  }

  if (data.status === "expired") {
    return {
      title: `${data.tournamentSlug} — Ergebnisse`,
      description: "Finale Ergebnisse von " + data.tournamentSlug,
      openGraph: {
        title: `${data.tournamentSlug} — Ergebnisse`,
        description: "Finale Ergebnisse von " + data.tournamentSlug,
        type: "website",
      },
    };
  }

  return {
    title: "Turnier nicht gefunden",
    openGraph: { title: "Turnier nicht gefunden" },
  };
}

// ============================================
// Error View
// ============================================

function ErrorView() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Turnier nicht gefunden
        </h1>
        <p className="text-slate-600">
          Dieser Gast-Link ist ungültig oder wurde gelöscht.
        </p>
      </div>
    </div>
  );
}

// ============================================
// Expired View
// ============================================

function ExpiredView({ tournamentSlug }: { tournamentSlug: string }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Turnier beendet
        </h1>
        <p className="text-slate-600 mb-4">
          Das Turnier &#8220;{tournamentSlug}&#8221; wurde beendet.
        </p>
        <p className="text-sm text-slate-500">
          Keine neuen Updates mehr verfügbar.
        </p>
      </div>
    </div>
  );
}

// ============================================
// Server Component
// ============================================

export default async function GuestViewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const data = await getGuestViewData(token);

  switch (data.status) {
    case "error":
      return <ErrorView />;
    case "expired":
      return <ExpiredView tournamentSlug={data.tournamentSlug} />;
    case "ok":
      return <GuestViewClient token={data.token} />;
  }
}
