/**
 * Match-Service
 *
 * CRUD operations for matches. Bridge between static tournament data
 * and live Supabase data.
 */

import { createClient } from "@/lib/supabase/client";
import type { Match, MatchDbRow } from "@/lib/types";
import { INITIAL_MATCHES } from "@/lib/tournament-data";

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
      const { data, error } = await supabase
        .from("matches")
        .select("*")
        .order("match_no", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        return data.map((row) => this.mapToMatch(row));
      }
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
