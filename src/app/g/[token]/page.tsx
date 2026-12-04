/**
 * Guest-View Route — /g/[token]
 *
 * Öffentlicher Gast-Zugang zu einem Turnier.
 * Server Component mit dynamischen OG-Tags + Client Component.
 */

import { type Metadata } from "next";
import type { Match, StandingsRow } from "@/lib/types";
import { getGuestViewData, type GuestViewData } from "../_guest-view-data";
import GuestViewClient from "./client";
import { StandingsService } from "@/lib/services/standings-service";
import { MatchService } from "@/lib/services/match-service";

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

  if (data.status === "archived") {
    return {
      title: `${data.tournamentSlug} — Ergebnisse`,
      description: `Finale Ergebnisse von ${data.tournamentSlug}`,
      openGraph: {
        title: `${data.tournamentSlug} — Ergebnisse`,
        description: `Finale Ergebnisse von ${data.tournamentSlug}`,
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
// Finale-Zusammenfassung (Archiviert)
// ============================================

function PodiumSpot({
  rank,
  team,
  className,
}: {
  rank: string;
  team: string;
  className: string;
}) {
  return (
    <div className={`flex flex-col items-center p-3 rounded-xl ${className}`}>
      <span className="text-2xl mb-1">{rank}</span>
      <span className="text-sm font-bold text-slate-900 dark:text-white text-center">
        {team}
      </span>
    </div>
  );
}

function FinaleTable({ standings }: { standings: StandingsRow[] }) {
  const groups = ["A", "B"] as const;

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const groupStandings = standings
          .filter((s) => s.group === group)
          .sort(
            (a, b) => b.points - a.points || b.goalDifference - a.goalDifference
          );

        if (!groupStandings.length) return null;

        return (
          <div key={group}>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Gruppe {group}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                    <th className="py-1.5 px-2 text-left">#</th>
                    <th className="py-1.5 px-2 text-left">Team</th>
                    <th className="py-1.5 px-2 text-center">Sp</th>
                    <th className="py-1.5 px-2 text-center">Tore</th>
                    <th className="py-1.5 px-2 text-center font-bold">Pkt</th>
                  </tr>
                </thead>
                <tbody>
                  {groupStandings.map((row, i) => (
                    <tr
                      key={row.team}
                      className="border-b border-slate-100 dark:border-slate-800"
                    >
                      <td className="py-1.5 px-2 text-slate-500 dark:text-slate-400">
                        {i + 1}
                      </td>
                      <td className="py-1.5 px-2 font-medium text-slate-900 dark:text-white">
                        {row.team}
                      </td>
                      <td className="py-1.5 px-2 text-center text-slate-600 dark:text-slate-300">
                        {row.played}
                      </td>
                      <td className="py-1.5 px-2 text-center text-slate-600 dark:text-slate-300">
                        {row.goalsFor}-{row.goalsAgainst}
                      </td>
                      <td className="py-1.5 px-2 text-center font-bold text-slate-900 dark:text-white">
                        {row.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ArchivView({
  tournamentSlug,
  matches,
}: {
  tournamentSlug: string;
  matches: Match[];
}) {
  const standings = StandingsService.calculateStandings(matches);

  // Determine podium teams from final matches
  const finalMatch = matches.find(
    (m) => m.phase === "final" && m.status === "finished"
  );
  const bronzeMatch = matches.find(
    (m) => m.phase === "bronze" && m.status === "finished"
  );

  let goldTeam = "—";
  let silverTeam = "—";
  let bronzeTeam = "—";

  if (finalMatch) {
    if (finalMatch.homeScore! > finalMatch.awayScore!) {
      goldTeam = finalMatch.homeTeam;
      silverTeam = finalMatch.awayTeam;
    } else {
      goldTeam = finalMatch.awayTeam;
      silverTeam = finalMatch.homeTeam;
    }
  }

  if (bronzeMatch) {
    bronzeTeam =
      bronzeMatch.homeScore! > bronzeMatch.awayScore!
        ? bronzeMatch.homeTeam
        : bronzeMatch.awayTeam;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-lg mx-auto px-4 py-4 text-center">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white capitalize">
            {tournamentSlug.replace(/-/g, " ")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Finale Ergebnisse
          </p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Podium */}
        <section>
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3 text-center">
            Podium
          </h2>
          <div className="flex items-end justify-center gap-3">
            {/* Silver - left */}
            <PodiumSpot
              rank="&#129302;"
              team={silverTeam}
              className="bg-slate-100 dark:bg-slate-700 flex-1 min-h-[80px] justify-center"
            />
            {/* Gold - center, taller */}
            <PodiumSpot
              rank="&#127947;"
              team={goldTeam}
              className="bg-yellow-50 dark:bg-yellow-900/30 flex-[1.5] min-h-[100px] justify-center ring-1 ring-yellow-300 dark:ring-yellow-600"
            />
            {/* Bronze - right */}
            <PodiumSpot
              rank="&#129303;"
              team={bronzeTeam}
              className="bg-orange-50 dark:bg-orange-900/30 flex-1 min-h-[80px] justify-center"
            />
          </div>
        </section>

        {/* End Standings */}
        <section>
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3">
            Endtabelle
          </h2>
          <FinaleTable standings={standings} />
        </section>

        {/* Final Matches */}
        {(finalMatch || bronzeMatch) && (
          <section>
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3">
              Finalspiele
            </h2>
            <div className="space-y-2">
              {finalMatch && (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-3">
                  <div className="text-center text-xs text-yellow-600 dark:text-yellow-400 font-medium mb-2">
                    Finale
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex-1 text-right pr-3">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {finalMatch.homeTeam}
                      </span>
                    </div>
                    <div className="w-16 text-center">
                      <span className="text-lg font-bold text-slate-900 dark:text-white">
                        {finalMatch.homeScore} : {finalMatch.awayScore}
                      </span>
                    </div>
                    <div className="flex-1 text-left pl-3">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {finalMatch.awayTeam}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              {bronzeMatch && (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-3">
                  <div className="text-center text-xs text-orange-600 dark:text-orange-400 font-medium mb-2">
                    Spiel um Platz 3
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex-1 text-right pr-3">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {bronzeMatch.homeTeam}
                      </span>
                    </div>
                    <div className="w-16 text-center">
                      <span className="text-lg font-bold text-slate-900 dark:text-white">
                        {bronzeMatch.homeScore} : {bronzeMatch.awayScore}
                      </span>
                    </div>
                    <div className="flex-1 text-left pl-3">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {bronzeMatch.awayTeam}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-lg mx-auto px-4 py-6 text-center border-t border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Turnier-Planner App
        </p>
      </footer>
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
    case "archived":
      return (
        <ArchivView
          tournamentSlug={data.tournamentSlug}
          matches={await MatchService.getAllMatches()}
        />
      );
    case "ok":
      return <GuestViewClient token={data.token} />;
  }
}
