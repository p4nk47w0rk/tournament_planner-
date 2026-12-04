/**
 * Integration Tests: GoalService mit mocktem Supabase
 *
 * Testet vollständige CRUD-Pipelines mit Supabase-Mock.
 * Mock nachbaut das fluent Query-Builder API von Supabase.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GoalService } from "@/lib/services/goal-service";
import type { GoalDbRow } from "@/lib/types";

// Supabase client mock
const mockSupabase = {
  from: vi.fn(),
  channel: vi.fn(() => ({
    on: vi.fn().mockReturnThis(),
    subscribe: vi.fn(),
  })),
};

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => mockSupabase,
}));

// Helper: create a chainable mock query builder
// In Supabase: .eq() returns chainable, .order() returns result, .delete() returns chain with .eq()
function makeChain(result: { data: unknown | null; error: unknown | null }) {
  const deleteChain: Record<string, unknown> = {
    eq: vi.fn().mockImplementation((_col: string, _val: unknown) => {
      return {
        then: (onFulfilled: any) => Promise.resolve(result).then(onFulfilled),
      };
    }),
  };

  const chain: Record<string, unknown> = {
    order: vi.fn().mockResolvedValue(result),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(result),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnValue(deleteChain),
  };
  // eq() returns chainable (thenable) that resolves to result when awaited
  chain.eq = vi.fn().mockImplementation((_col: string, _val: unknown) => {
    return {
      ...chain,
      then: (onFulfilled: any) => Promise.resolve(result).then(onFulfilled),
    };
  });
  return chain;
}

describe("GoalService integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("addGoal", () => {
    it("should add a goal and update match score", async () => {
      const mockRow: GoalDbRow = {
        id: 100,
        match_id: 5,
        team: "Varnsdorf",
        minute: "42",
        player: "Kuba",
        created_at: "2024-01-15T10:42:00Z",
      };
      const mockMatch = { home_team: "Varnsdorf", away_team: "Šluknov B" };
      const goalsResult = {
        data: [{ team: "Varnsdorf" }, { team: "Šluknov B" }],
        error: null,
      };
      const matchResult = { data: mockMatch, error: null };

      const insertChain = makeChain({ data: mockRow, error: null });
      const goalsChain = makeChain(goalsResult);
      const matchChain = makeChain(matchResult);
      const updateChain = makeChain({ data: null, error: null });

      // Setup .then on eq to return chainable
      const goalsChainWithEq = goalsChain as Record<string, unknown>;
      goalsChainWithEq.eq = vi.fn().mockImplementation(() => ({
        ...goalsChain,
        then: (fn: any) => Promise.resolve(goalsResult).then(fn),
      }));

      const matchChainWithEq = matchChain as Record<string, unknown>;
      matchChainWithEq.eq = vi.fn().mockImplementation(() => ({
        ...matchChain,
        then: (fn: any) => Promise.resolve(matchResult).then(fn),
      }));

      let callNum = 0;
      mockSupabase.from.mockImplementation((table: string) => {
        callNum++;
        if (callNum === 1) return insertChain; // insert
        if (callNum === 2) return goalsChainWithEq; // select goals
        if (callNum === 3) return matchChainWithEq; // select match
        return updateChain; // update
      });

      const goal = await GoalService.addGoal(5, "Varnsdorf", "42", "Kuba");

      expect(goal.id).toBe(100);
      expect(goal.matchId).toBe(5);
      expect(goal.team).toBe("Varnsdorf");
      expect(goal.minute).toBe("42");
      expect(goal.player).toBe("Kuba");
      expect(updateChain.update).toHaveBeenCalledWith({
        home_score: 1,
        away_score: 1,
        status: "live",
      });
    });

    it("should normalize empty minute to null", async () => {
      const mockRow: GoalDbRow = {
        id: 101,
        match_id: 5,
        team: "Šluknov B",
        minute: null,
        player: null,
        created_at: "2024-01-15T10:50:00Z",
      };
      const mockMatch = { home_team: "Varnsdorf", away_team: "Šluknov B" };

      const insertChain = makeChain({ data: mockRow, error: null });
      const goalsChain = makeChain({
        data: [{ team: "Šluknov B" }],
        error: null,
      });
      const matchChain = makeChain({ data: mockMatch, error: null });
      const updateChain = makeChain({ data: null, error: null });

      const goalsChainWithEq = goalsChain as Record<string, unknown>;
      goalsChainWithEq.eq = vi.fn().mockImplementation(() => ({
        ...goalsChain,
        then: (fn: any) =>
          Promise.resolve({ data: [{ team: "Šluknov B" }], error: null }).then(
            fn
          ),
      }));

      const matchChainWithEq = matchChain as Record<string, unknown>;
      matchChainWithEq.eq = vi.fn().mockImplementation(() => ({
        ...matchChain,
        then: (fn: any) =>
          Promise.resolve({ data: mockMatch, error: null }).then(fn),
      }));

      let callNum = 0;
      mockSupabase.from.mockImplementation((table: string) => {
        callNum++;
        if (callNum === 1) return insertChain;
        if (callNum === 2) return goalsChainWithEq;
        if (callNum === 3) return matchChainWithEq;
        return updateChain;
      });

      const goal = await GoalService.addGoal(5, "Šluknov B");
      expect(goal.minute).toBe(null);
      expect(goal.player).toBe(null);
      expect(updateChain.update).toHaveBeenCalledWith({
        home_score: 0,
        away_score: 1,
        status: "live",
      });
    });

    it("should throw when Supabase insert returns error", async () => {
      const chain = makeChain({
        data: null,
        error: new Error("Insert failed"),
      });

      mockSupabase.from.mockReturnValueOnce(chain);

      await expect(
        GoalService.addGoal(5, "Varnsdorf", "42", "Kuba")
      ).rejects.toThrow("Insert failed");
    });

    it("should throw when no data returned", async () => {
      const chain = makeChain({ data: null, error: null }) as any;
      chain.insert.mockReturnValueOnce(chain);
      chain.select.mockReturnValueOnce(chain);
      chain.single.mockResolvedValueOnce({ data: null, error: null });

      mockSupabase.from.mockReturnValueOnce(chain);

      await expect(
        GoalService.addGoal(5, "Varnsdorf", "42", "Kuba")
      ).rejects.toThrow("Goal created but no data returned");
    });
  });

  describe("getGoals", () => {
    it("should return goals sorted by creation time", async () => {
      const mockRows: GoalDbRow[] = [
        {
          id: 1,
          match_id: 5,
          team: "A",
          minute: "60",
          player: "P4",
          created_at: "2024-01-15T11:00:00Z",
        },
        {
          id: 3,
          match_id: 5,
          team: "A",
          minute: "10",
          player: "P1",
          created_at: "2024-01-15T10:10:00Z",
        },
      ];

      const chain = makeChain({ data: mockRows, error: null });

      mockSupabase.from.mockReturnValueOnce(chain);

      const goals = await GoalService.getGoals(5);

      expect(goals).toHaveLength(2);
      expect(goals[0].id).toBe(3);
      expect(goals[1].id).toBe(1);
    });

    it("should return empty array when no goals found", async () => {
      const chain = makeChain({ data: null, error: null });

      mockSupabase.from.mockReturnValueOnce(chain);

      const goals = await GoalService.getGoals(999);
      expect(goals).toEqual([]);
    });

    it("should throw when Supabase returns error", async () => {
      const chain = makeChain({
        data: null,
        error: new Error("Select failed"),
      });

      mockSupabase.from.mockReturnValueOnce(chain);

      await expect(GoalService.getGoals(5)).rejects.toThrow("Select failed");
    });
  });

  describe("removeGoal", () => {
    it("should delete a goal", async () => {
      const chain = makeChain({ data: null, error: null });

      mockSupabase.from.mockReturnValueOnce(chain);

      await expect(GoalService.removeGoal(1)).resolves.toBeUndefined();
    });

    it("should throw when deletion fails", async () => {
      const chain = makeChain({
        data: null,
        error: new Error("Delete failed"),
      });

      mockSupabase.from.mockReturnValueOnce(chain);

      await expect(GoalService.removeGoal(1)).rejects.toThrow("Delete failed");
    });
  });

  describe("subscribeToGoals", () => {
    it("should create a channel for the match", () => {
      const callback = vi.fn();
      mockSupabase.channel.mockReturnValueOnce({
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn(),
      });

      GoalService.subscribeToGoals(5, callback);

      expect(mockSupabase.channel).toHaveBeenCalledWith("goals-5");
    });
  });
});
