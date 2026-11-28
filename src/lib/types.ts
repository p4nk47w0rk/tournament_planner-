/**
 * Shared Types für Tournament Planner
 */

// ============================================
// Match Types
// ============================================

export type MatchPhase =
  "group" | "play_in" | "quarterfinal" | "semifinal" | "final" | "bronze";
export type MatchStatus = "scheduled" | "live" | "finished";

export interface Match {
  id: number;
  matchNo: number;
  time: string;
  pitch: "A" | "B";
  group: "A" | "B";
  phase: MatchPhase;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  fairplay: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================
// Goal Types
// ============================================

export interface Goal {
  id: number;
  matchId: number;
  team: string;
  minute: string | null;
  player: string | null;
  createdAt: string;
}

// ============================================
// Standings Types
// ============================================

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
  rank: number | null;
  logo?: string;
}

// ============================================
// Team Types
// ============================================

export interface Team {
  name: string;
  group: "A" | "B";
  shortName: string;
  color: string;
  logo?: string;
  founded?: string;
  stadium?: string;
  website?: string;
  address?: string;
  league?: string;
  about?: string;
}

// ============================================
// Auth Types
// ============================================

export type Role = "admin" | "guest";

export interface AuthState {
  user: import("@supabase/supabase-js").User | null;
  session: import("@supabase/supabase-js").Session | null;
  role: Role;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ============================================
// Guest Token Types (T01-T06)
// ============================================

export interface GuestToken {
  id: string;
  token: string;
  tournamentSlug: string;
  expiresAt?: string;
  isValid?: boolean;
  archived?: boolean;
  createdAt: string;
}

export interface GuestTokenDbRow {
  id: string;
  tournament_slug: string;
  token: string;
  expires_at?: string;
  archived?: boolean;
  created_at: string;
}

// ============================================
// Database Row Types
// ============================================

export interface GoalDbRow {
  id: number;
  match_id: number;
  team: string;
  minute: string | null;
  player: string | null;
  created_at: string;
}

export interface MatchDbRow {
  id: number;
  match_no: number;
  time: string;
  pitch: "A" | "B";
  group: "A" | "B";
  phase: string;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  fairplay: boolean;
  created_at?: string;
  updated_at?: string;
}
