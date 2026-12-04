/**
 * GuestViewClient — Client Component
 *
 * Gast-View mit Supabase Realtime.
 * Layout: Header → LIVE → Nächste → Ergebnisse → Gruppenstand → Footer
 */

"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MatchService } from "@/lib/services/match-service";
import { StandingsService } from "@/lib/services/standings-service";
import type { Match } from "@/lib/types";

// ============================================
// Types
// ============================================

type SectionType = "live" | "scheduled" | "finished";

// ============================================
// SVG Icons
// ============================================

function FootballIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function LivePulseIcon({ className = "w-2 h-2" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 8 8" fill="currentColor">
      <circle cx="4" cy="4" r="4" />
    </svg>
  );
}

function ChevronIcon({
  className = "w-4 h-4",
  open,
}: {
  className?: string;
  open: boolean;
}) {
  return (
    <svg
      className={`${className} transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// ============================================
// Match Card (Guest View — read-only)
// ============================================

function GuestMatchCard({ match }: { match: Match }) {
  const isLive = match.status === "live";
  const isFinished = match.status === "finished";
  const isScheduled = match.status === "scheduled";

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-3 mb-2 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        {/* Home team */}
        <div className="flex-1 text-right pr-3 min-w-0">
          <span className="font-semibold text-slate-900 dark:text-white text-sm truncate block">
            {match.homeTeam}
          </span>
        </div>

        {/* Score / Time */}
        <div className="w-16 text-center flex-shrink-0">
          {isLive || isFinished ? (
            <div className="flex items-center justify-center gap-1">
              <span
                className={`text-lg font-bold ${isLive ? "text-green-600 dark:text-green-400" : "text-slate-900 dark:text-white"}`}
              >
                {match.homeScore ?? "-"}
              </span>
              <span className="text-slate-400 dark:text-slate-500">:</span>
              <span
                className={`text-lg font-bold ${isLive ? "text-green-600 dark:text-green-400" : "text-slate-900 dark:text-white"}`}
              >
                {match.awayScore ?? "-"}
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {match.time}
            </span>
          )}
        </div>

        {/* Away team */}
        <div className="flex-1 text-left pl-3 min-w-0">
          <span className="font-semibold text-slate-900 dark:text-white text-sm truncate block">
            {match.awayTeam}
          </span>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex items-center justify-center mt-1 gap-2">
        {isLive && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
            </span>
            LIVE
          </span>
        )}
        {isFinished && (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Beendet
          </span>
        )}
        {isScheduled && (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {match.pitch}
          </span>
        )}
      </div>
    </div>
  );
}

// ============================================
// Collapsible Section
// ============================================

function CollapsibleSection({
  title,
  badge,
  icon,
  children,
}: {
  title: string;
  badge?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <section className="mb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-2 px-1 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            {title}
          </h2>
          {badge && (
            <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs rounded-md font-medium">
              {badge}
            </span>
          )}
        </div>
        <ChevronIcon open={open} className="w-4 h-4 text-slate-400" />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${open ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        {children}
      </div>
    </section>
  );
}

// ============================================
// Standings Table
// ============================================

function StandingsTable() {
  const standings = StandingsService.calculateStandings([]);

  if (!standings.length) return null;

  return (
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
          {standings.map((row, i) => (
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
  );
}

// ============================================
// Pull-to-Refresh Button
// ============================================

function RefreshButton({ onRefresh }: { onRefresh: () => void }) {
  return (
    <button
      onClick={onRefresh}
      className="fixed bottom-4 right-4 w-12 h-12 bg-sage-600 dark:bg-sage-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-sage-700 dark:hover:bg-sage-600 active:scale-95 transition-all z-50"
      aria-label="Aktualisieren"
      style={{ minWidth: "44px", minHeight: "44px" }}
    >
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    </button>
  );
}

// ============================================
// Main Guest View Client
// ============================================

function GuestViewClientInner({ token }: { token: string }) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    try {
      const data = await MatchService.getAllMatches();
      setMatches(data);
      setError(null);
    } catch (err) {
      console.error("Failed to load matches:", err);
      setError("Fehler beim Laden");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();

    // Subscribe to realtime match updates
    const unsubscribe = MatchService.subscribeToAll(() => {
      loadMatches();
    });

    return unsubscribe;
  }, [loadMatches]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-sage-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Lädt...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">
            {error}
          </p>
          <button
            onClick={loadMatches}
            className="text-sm text-sage-600 dark:text-sage-400 underline"
          >
            Erneut versuchen
          </button>
        </div>
      </div>
    );
  }

  const liveMatches = matches.filter((m) => m.status === "live");
  const scheduledMatches = matches
    .filter((m) => m.status === "scheduled")
    .sort((a, b) => a.time.localeCompare(b.time));
  const finishedMatches = matches.filter((m) => m.status === "finished");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FootballIcon className="w-5 h-5 text-sage-600 dark:text-sage-400" />
            <h1 className="text-base font-bold text-slate-900 dark:text-white capitalize">
              {token}
            </h1>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Live Ergebnisse
          </span>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-4">
        {/* LIVE Section */}
        {liveMatches.length > 0 && (
          <CollapsibleSection
            title="LIVE"
            badge={String(liveMatches.length)}
            icon={<LivePulseIcon className="w-3 h-3 text-green-500" />}
          >
            {liveMatches.map((match) => (
              <GuestMatchCard key={match.id} match={match} />
            ))}
          </CollapsibleSection>
        )}

        {/* Nächste Section */}
        {scheduledMatches.length > 0 && (
          <CollapsibleSection
            title="Nächste"
            badge={String(scheduledMatches.length)}
          >
            {scheduledMatches.map((match) => (
              <GuestMatchCard key={match.id} match={match} />
            ))}
          </CollapsibleSection>
        )}

        {/* Ergebnisse Section */}
        {finishedMatches.length > 0 && (
          <CollapsibleSection
            title="Ergebnisse"
            badge={String(finishedMatches.length)}
          >
            {finishedMatches.map((match) => (
              <GuestMatchCard key={match.id} match={match} />
            ))}
          </CollapsibleSection>
        )}

        {/* Gruppenstand Section */}
        <CollapsibleSection title="Gruppenstand">
          <StandingsTable />
        </CollapsibleSection>
      </main>

      {/* Footer */}
      <footer className="max-w-lg mx-auto px-4 py-6 text-center border-t border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Turnier-Planner App
        </p>
      </footer>

      {/* Refresh Button */}
      <RefreshButton onRefresh={loadMatches} />
    </div>
  );
}

export default function GuestViewClient({ token }: { token: string }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-sage-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <GuestViewClientInner token={token} />
    </Suspense>
  );
}
