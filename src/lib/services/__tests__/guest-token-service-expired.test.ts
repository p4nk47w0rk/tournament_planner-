/**
 * Tests: GuestTokenService — isTokenExpired
 *
 * Testet die neue isTokenExpired Method.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Supabase client
const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => mockSupabase,
}));

// Mock isValidFormat by not mocking the service directly
// Instead, we test the full isTokenExpired which calls isValidFormat internally

const { GuestTokenService } = await import("../guest-token-service");

describe("GuestTokenService — isTokenExpired", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return true for invalid format", async () => {
    const result = await GuestTokenService.isTokenExpired("INVALID");
    expect(result).toBe(true);
  });

  it("should return true when DB query fails", async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ error: "DB error", data: null }),
        }),
      }),
    });

    const result = await GuestTokenService.isTokenExpired("abcdef0123456789");
    expect(result).toBe(true);
  });

  it("should return true for archived token", async () => {
    const now = new Date().toISOString();
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 1,
              token: "abcdef0123456789",
              tournament_slug: "test-cup",
              created_at: oneHourAgo,
              archived_at: now,
            },
            error: null,
          }),
        }),
      }),
    });

    const result = await GuestTokenService.isTokenExpired("abcdef0123456789");
    expect(result).toBe(true);
  });

  it("should return false for non-archived, fresh token", async () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 1,
              token: "abcdef0123456789",
              tournament_slug: "test-cup",
              created_at: oneHourAgo,
              archived_at: null,
            },
            error: null,
          }),
        }),
      }),
    });

    const result = await GuestTokenService.isTokenExpired("abcdef0123456789");
    expect(result).toBe(false);
  });

  it("should return true for token older than 24h", async () => {
    const twoDaysAgo = new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000
    ).toISOString();

    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 1,
              token: "abcdef0123456789",
              tournament_slug: "test-cup",
              created_at: twoDaysAgo,
              archived_at: null,
            },
            error: null,
          }),
        }),
      }),
    });

    const result = await GuestTokenService.isTokenExpired("abcdef0123456789");
    expect(result).toBe(true);
  });

  it("should return true when token does not exist", async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      }),
    });

    const result = await GuestTokenService.isTokenExpired("abcdef0123456789");
    expect(result).toBe(true);
  });
});
