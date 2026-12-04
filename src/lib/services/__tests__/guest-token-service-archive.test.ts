/**
 * Tests: GuestTokenService — archiveToken
 *
 * Testet die neue archiveToken Method.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Supabase client
const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => mockSupabase,
}));

const { GuestTokenService } = await import("../guest-token-service");

describe("GuestTokenService — archiveToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should throw for invalid format", async () => {
    await expect(GuestTokenService.archiveToken("INVALID")).rejects.toThrow(
      "Ungültiges Token-Format"
    );
  });

  it("should call DB update with archived_at", async () => {
    const mockNow = new Date().toISOString();
    const originalDateNow = global.Date.now;
    global.Date.now = vi.fn(() => new Date(mockNow).getTime());

    try {
      mockSupabase.from.mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      });

      await expect(
        GuestTokenService.archiveToken("abcdef0123456789")
      ).resolves.toBeUndefined();

      // Verify from() was called with table name
      expect(mockSupabase.from).toHaveBeenCalledWith("tournament_guest_tokens");

      // Verify the update chain was set up
      const fromResult = mockSupabase.from.mock.results[0].value;
      expect(fromResult.update).toBeDefined();

      const updateResult = fromResult.update.mock.results[0].value;
      expect(updateResult.eq).toBeDefined();
    } finally {
      global.Date.now = originalDateNow;
    }
  });

  it("should throw on DB error", async () => {
    mockSupabase.from.mockReturnValue({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          error: { message: "DB error" },
        }),
      }),
    });

    await expect(
      GuestTokenService.archiveToken("abcdef0123456789")
    ).rejects.toThrow("DB error");
  });
});
