/**
 * Match-Service
 *
 * CRUD operations for matches. Bridge between static tournament data
 * and live Supabase data.
 */

import { createClient } from "@/lib/supabase/client";
import type { Match, MatchDbRow } from "@/lib/types";
import { INITIAL_MATCHES } from "@/lib/tournament-data";

/**
 * Aggregate goal counts per match from goals data.
 */
function aggregateGoalCounts(
  goalsData: Array<{ match_id: number; team: string }>
): Map<number, Record<string, number>> {
  const goalCounts = new Map<number, Record<string, number>>();

  for (const g of goalsData) {
    if (!goalCounts.has(g.match_id)) {
      goalCounts.set(g.match_id, {});
    }
    const counts = goalCounts.get(g.match_id)!;
    counts[g.team] = (counts[g.team] ?? 0) + 1;
  }

  return goalCounts;
}

/**
 * Calculate scores from goal counts when both scores are null.
 */
function calculateScores(
  row: MatchDbRow,
  goalCounts: Map<number, Record<string, number>>
): { homeScore: number | null; awayScore: number | null } {
  let homeScore = row.home_score;
  let awayScore = row.away_score;

  if (homeScore === null && awayScore === null) {
    const counts = goalCounts.get(row.id);
    if (counts) {
      homeScore = counts[row.home_team] ?? 0;
      awayScore = counts[row.away_team] ?? 0;
    }
  }

  return { homeScore, awayScore };
}

export class MatchService {
  /**
   * Map Supabase row to Match interface — pure function
   */
  static mapToMatch(row: MatchDbRow): Match {
    return {
      id: row.id,
      matchNo: row.match_no,
      time: row.time,
      pitch: row.pitch,
      group: row.group_name,
      phase: row.phase,
      homeTeam: row.home_team,
      awayTeam: row.away_team,
      homeScore: row.home_score,
      awayScore: row.away_score,
      status: row.status,
      fairplay: row.fairplay,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Determine match status from scores — pure function
   */
  static determineStatus(
    homeScore: number | null,
    awayScore: number | null
  ): "scheduled" | "live" | "finished" {
    if (homeScore === null && awayScore === null) return "scheduled";
    if ((homeScore ?? 0) > 0 || (awayScore ?? 0) > 0) return "live";
    return "finished";
  }

  /**
   * Get all matches from Supabase (or fallback to static data)
   */
  static async getAllMatches(): Promise<Match[]> {
    try {
      const supabase = createClient();

      // Load matches
      const { data: matchesData, error: matchesError } = await supabase
        .from("matches")
        .select("*")
        .order("match_no", { ascending: true });

      if (matchesError) throw matchesError;
      if (!matchesData || matchesData.length === 0) {
        return INITIAL_MATCHES;
      }

      // Load all goals at once (one DB round-trip)
      const { data: goalsData, error: goalsError } = await supabase
        .from("goals")
        .select("match_id, team")
        .order("match_id");

      // Aggregate goal counts per match per team
      const goalCounts =
        goalsError || !goalsData
          ? new Map<number, Record<string, number>>()
          : aggregateGoalCounts(goalsData);

      // Map rows to Match objects, deriving scores from goals if needed
      return matchesData.map((row) => {
        const { homeScore, awayScore } = calculateScores(row, goalCounts);

        return this.mapToMatch({
          ...row,
          home_score: homeScore,
          away_score: awayScore,
        });
      });
    } catch (err) {
      console.warn(
        "Failed to fetch matches from Supabase, using static data:",
        err
      );
    }

    // Fallback to static data
    return INITIAL_MATCHES;
  }

  /**
   * Update score for a match
   */
  static async updateScore(
    matchId: number,
    homeScore: number,
    awayScore: number
  ): Promise<Match> {
    const supabase = createClient();
    const status = this.determineStatus(homeScore, awayScore);

    const { data, error } = await supabase
      .from("matches")
      .update({ home_score: homeScore, away_score: awayScore, status })
      .eq("id", matchId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new Error("Match not found");

    return this.mapToMatch(data);
  }

  /**
   * Subscribe to all match changes (realtime)
   */
  static subscribeToAll(callback: () => void) {
    const supabase = createClient();

    // Unique channel name per call to avoid "already subscribed" errors on remount
    const channelId = `all-matches-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "matches",
        },
        () => {
          callback();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }
}
