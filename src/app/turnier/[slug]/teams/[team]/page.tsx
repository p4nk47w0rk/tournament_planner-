"use client";

import { useParams, useRouter } from "next/navigation";
import { useTransition, useCallback, useMemo, ViewTransition } from "react";
import { TEAMS, INITIAL_MATCHES, PLAYOFF_MATCHES } from "@/lib/tournament-data";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { BackButton, TeamHero, TeamStats } from "./team-sections";
import {
  TeamAddress,
  TeamWebsite,
  TeamAbout,
  TeamMatchesList,
} from "./team-info";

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

export default function TeamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const t = useTranslations("teams");

  const teamSlug = (params.team as string) || "";
  const team = TEAMS.find((t) => toSlug(t.name) === teamSlug) as
    TeamData | undefined;

  const handleBack = useCallback(() => {
    startTransition(() => {
      router.back();
    });
  }, [router, startTransition]);

  const teamMatches = useMemo(() => {
    if (!team) return [];
    const allMatches = [...INITIAL_MATCHES, ...PLAYOFF_MATCHES];
    return allMatches.filter(
      (m) => m.homeTeam === team.name || m.awayTeam === team.name
    );
  }, [team]);

  if (!team) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-slate-ink dark:text-dark-text mb-4">
          Team nicht gefunden
        </h2>
        <Link
          href="/turnier/bambini-cup-2026/teams"
          className="text-sage hover:underline"
        >
          ← {t("backToTeams")}
        </Link>
      </div>
    );
  }

  const teamNameSlug = toSlug(team.name);

  return (
    <ViewTransition
      enter={{
        "nav-forward-team": "nav-forward-team",
        default: "none",
      }}
      exit={{
        "nav-forward-team": "nav-forward-team",
        default: "none",
      }}
      default="none"
    >
      <div className="max-w-3xl mx-auto">
        <BackButton onClick={handleBack} label={t("backToTeams")} />
        <TeamHero team={team} teamNameSlug={teamNameSlug} />
        <TeamStats team={team} />
        {team.address && (
          <TeamAddress address={team.address} label={t("address")} />
        )}
        {team.website && (
          <TeamWebsite website={team.website} color={team.color} />
        )}
        {team.about && <TeamAbout about={team.about} label={t("about")} />}
        <TeamMatchesList team={team} teamMatches={teamMatches} />
      </div>
    </ViewTransition>
  );
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
}
