/**
 * Tournament data type definitions.
 */

import type { Team as TeamType } from "@/lib/types";

export interface Team extends TeamType {}

export interface Match {
  id: number;
  matchNo: number;
  time: string;
  pitch: "A" | "B";
  group: "A" | "B";
  phase:
    "group" | "play_in" | "quarterfinal" | "semifinal" | "final" | "bronze";
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: "scheduled" | "live" | "finished";
  fairplay: boolean;
}

export interface StandingsRow {
  team: string;
  group: "A" | "B";
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  fairplayPoints: number;
  rank: number;
}
