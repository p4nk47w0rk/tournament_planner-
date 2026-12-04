/**
 * Tests: getGuestViewData Helper
 *
 * Testet die Datenbeschaffung für die Guest-View Route.
 * Separat vom Next.js-Route-Stack, daher leicht testbar.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Supabase client BEFORE importing the service
const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => mockSupabase,
}));

// Mock GuestTokenService — top level vi.mock
const mockValidateToken = vi.fn();
const mockGetTokenByToken = vi.fn();
vi.mock("@/lib/services/guest-token-service", () => ({
  GuestTokenService: {
    validateToken: (...args: unknown[]) => mockValidateToken(...args),
    getTokenByToken: (...args: unknown[]) => mockGetTokenByToken(...args),
  },
}));

const { getGuestViewData } = await import("../_guest-view-data");

describe("getGuestViewData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("invalid token", () => {
    it("should return error status for invalid format", async () => {
      mockValidateToken.mockResolvedValue(false);
      mockGetTokenByToken.mockResolvedValue(null);

      const result = await getGuestViewData("INVALID000000000");

      expect(result).toEqual({
        status: "error" as const,
        message: "Turnier nicht gefunden",
      });
    });

    it("should return error status for non-existent token", async () => {
      mockValidateToken.mockResolvedValue(false);
      mockGetTokenByToken.mockResolvedValue(null);

      const result = await getGuestViewData("abcdef0123456789");

      expect(result).toEqual({
        status: "error" as const,
        message: "Turnier nicht gefunden",
      });
    });
  });

  describe("expired token", () => {
    it("should return expired status for old token", async () => {
      // Token exists but is expired (not archived)
      mockValidateToken.mockResolvedValue(false);
      mockGetTokenByToken.mockResolvedValue({
        token: "abcdef0123456789",
        tournamentSlug: "bambinicup-2026",
        archivedAt: null,
      });

      const result = await getGuestViewData("abcdef0123456789");

      expect(result).toHaveProperty("status", "expired");
      expect(result).toHaveProperty("tournamentSlug", "bambinicup-2026");
    });
  });

  describe("archived token", () => {
    it("should return archived status when token is archived", async () => {
      mockValidateToken.mockResolvedValue(false);
      mockGetTokenByToken.mockResolvedValue({
        token: "abcdef0123456789",
        tournamentSlug: "bambinicup-2026",
        archivedAt: "2026-12-04T10:00:00Z",
      });

      const result = await getGuestViewData("abcdef0123456789");

      expect(result).toHaveProperty("status", "archived");
      expect(result).toHaveProperty("tournamentSlug", "bambinicup-2026");
    });
  });

  describe("valid token", () => {
    it("should return tournament data for valid token", async () => {
      mockValidateToken.mockResolvedValue(true);
      mockGetTokenByToken.mockResolvedValue({
        token: "abcdef0123456789",
        tournamentSlug: "bambinicup-2026",
        archivedAt: null,
      });

      // Mock MatchService.getAllMatches
      const { MatchService } = await import("@/lib/services/match-service");
      vi.spyOn(MatchService, "getAllMatches").mockResolvedValue([
        {
          id: 1,
          matchNo: 1,
          time: "09:15",
          pitch: "A" as const,
          group: "A" as const,
          phase: "group",
          homeTeam: "Varnsdorf",
          awayTeam: "Šluknov B",
          homeScore: 2,
          awayScore: 1,
          status: "finished",
          fairplay: false,
        },
      ]);

      const result = await getGuestViewData("abcdef0123456789");

      if (result.status !== "ok") {
        throw new Error("Expected ok status");
      }
      expect(result.status).toBe("ok");
      expect(result).toHaveProperty("tournamentSlug", "bambinicup-2026");
      expect(Array.isArray(result.matches)).toBe(true);
      expect(result.matches).toHaveLength(1);
    });
  });
});
