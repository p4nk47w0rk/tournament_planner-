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
// Guest Token Types (für Guest View / QR Sharing)
// ============================================

export interface GuestToken {
  id: number;
  token: string;
  tournamentSlug: string;
  createdAt: string;
  archivedAt: string | null;
}

export interface GuestTokenDbRow {
  id: number;
  token: string;
  tournament_slug: string;
  created_at: string;
  archived_at: string | null;
}

// ============================================
// DB Row Types (for type-safe Supabase mapping)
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
  group_name: "A" | "B";
  phase: MatchPhase;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: MatchStatus;
  fairplay: boolean;
  created_at: string;
  updated_at: string;
}
