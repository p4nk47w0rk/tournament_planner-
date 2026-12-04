/**
 * Guest-View Route — /g/[token]
 *
 * Öffentlicher Gast-Zugang zu einem Turnier.
 * Server Component mit dynamischen OG-Tags.
 */

import { type Metadata } from "next";
import type { Match } from "@/lib/types";
import { getGuestViewData, type GuestViewData } from "../_guest-view-data";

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
// Guest View
// ============================================

function GuestView({
  tournamentSlug,
  matches,
}: {
  tournamentSlug: string;
  matches: Match[];
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-lg mx-auto p-4">
        <header className="mb-6 text-center">
          <h1 className="text-xl font-bold text-slate-900 capitalize">
            {tournamentSlug.replace(/-/g, " ")}
          </h1>
          <p className="text-sm text-slate-500">Live Ergebnisse</p>
        </header>
        <main>
          {matches.map((match) => (
            <div
              key={match.id}
              className="bg-white rounded-lg shadow-sm p-4 mb-3"
            >
              <div className="flex justify-between items-center">
                <div className="flex-1 text-right pr-4">
                  <span className="font-medium">{match.homeTeam}</span>
                </div>
                <div className="w-16 text-center">
                  <span className="text-sm text-slate-500">{match.time}</span>
                </div>
                <div className="flex-1 pl-4">
                  <span className="font-medium">{match.awayTeam}</span>
                </div>
              </div>
              <div className="text-center mt-2">
                <span className="text-lg font-bold">
                  {match.homeScore ?? "-"} : {match.awayScore ?? "-"}
                </span>
              </div>
            </div>
          ))}
        </main>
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
      return (
        <GuestView
          tournamentSlug={data.tournamentSlug}
          matches={data.matches}
        />
      );
  }
}
