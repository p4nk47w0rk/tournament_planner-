"use client";

/**
 * Core team detail sub-components (hero, stats, back button).
 * Info cards moved to team-info.tsx.
 */

import { ViewTransition } from "react";
import { useTranslations } from "next-intl";

interface TeamData {
  name: string;
  group: "A" | "B";
  shortName: string;
  color: string;
  logo?: string;
  founded?: string;
  stadium?: string;
  address?: string;
  website?: string;
  league?: string;
  about?: string;
}

/* ── Back button ───────────────────────────────────────────── */

export function BackButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <div className="mb-6">
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 text-sm text-slate-stone hover:text-sage dark:hover:text-dark-text transition-colors
                   focus:outline-none focus:ring-2 focus:ring-sage rounded-lg px-3 py-2"
        aria-label="Zurück zu den Mannschaften"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        {label}
      </button>
    </div>
  );
}

/* ── Team hero banner ──────────────────────────────────────── */

export function TeamHero({
  team,
  teamNameSlug,
}: {
  team: TeamData;
  teamNameSlug: string;
}) {
  const t = useTranslations("teams");
  return (
    <ViewTransition name={`team-card-${teamNameSlug}`}>
      <div
        className={`
          relative rounded-2xl overflow-hidden
          bg-gradient-to-br ${team.color}
          h-56 sm:h-64 flex flex-col items-center justify-center
          shadow-xl
        `}
        style={{ margin: 0 }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
          <svg viewBox="0 0 100 100" className="w-full h-full fill-white">
            <circle cx="80" cy="20" r="40" />
            <circle cx="100" cy="0" r="30" />
            <circle cx="60" cy="0" r="20" />
          </svg>
        </div>
        <div className="relative z-10 mb-4">
          {team.logo ? (
            <div className="w-24 h-24 flex items-center justify-center bg-white/90 dark:bg-white/80 rounded-xl p-3 shadow-lg backdrop-blur-sm">
              <img
                src={team.logo}
                alt={`${team.name} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-24 h-24 bg-white/90 dark:bg-white/80 rounded-xl flex items-center justify-center shadow-lg backdrop-blur-sm">
              <span className="text-xl font-bold text-slate-ink font-mono">
                {team.shortName}
              </span>
            </div>
          )}
        </div>
        <h1 className="relative z-10 text-white text-2xl sm:text-3xl font-bold text-center px-4 drop-shadow-md">
          {team.name}
        </h1>
        <div className="relative z-10 mt-2">
          <span className="inline-block bg-black/20 backdrop-blur-sm text-white/90 text-xs font-mono font-bold px-3 py-1 rounded-full">
            {t("group")} {team.group}
          </span>
        </div>
      </div>
    </ViewTransition>
  );
}

/* ── Team stats ────────────────────────────────────────────── */

export function TeamStats({ team }: { team: TeamData }) {
  const t = useTranslations("teams");
  return (
    <div className="rounded-2xl border shadow-sm overflow-hidden">
      <div
        className="h-1.5 bg-gradient-to-r w-full bg-transparent"
        style={{
          background: `linear-gradient(to right, ${extractColors(team.color)})`,
        }}
      />
      <div className="p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {team.founded && team.founded !== "—" && (
            <StatItem
              label={t("founded")}
              value={team.founded}
              gradient={team.color}
            />
          )}
          {team.league && <StatItem label={t("league")} value={team.league} />}
          {team.stadium && (
            <StatItem label={t("stadium")} value={team.stadium} />
          )}
          <StatItem
            label={t("pitch")}
            value={team.group}
            gradient={team.color}
          />
        </div>
      </div>
    </div>
  );
}

export function extractColors(colorClass: string): string {
  // Convert 'from-blue-500 to-blue-700' to actual colors
  const parts = colorClass.split(" ");
  const from = parts[0].replace("from-", "");
  const to = parts[2]?.replace("to-", "");
  return `var(--${from}), var(--${to})`;
}

function StatItem({
  label,
  value,
  gradient,
}: {
  label: string;
  value: string;
  gradient?: string;
}) {
  return (
    <div className="text-center">
      <div className="text-xs text-slate-stone font-mono mb-1 uppercase tracking-wider">
        {label}
      </div>
      {gradient ? (
        <div
          className={`text-lg font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}
        >
          {value}
        </div>
      ) : (
        <div className="text-sm font-bold text-slate-ink dark:text-dark-text line-clamp-1">
          {value}
        </div>
      )}
    </div>
  );
}
