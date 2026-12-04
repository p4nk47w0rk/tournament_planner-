/**
 * Unit Tests: GuestTokenService.getTokenByToken
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GuestTokenService } from "../guest-token-service";

const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({ createClient: () => mockSupabase }));

describe("GuestTokenService.getTokenByToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return token with tournament slug", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "bambinicup-2026",
      created_at: "2024-01-01T00:00:00Z",
    };
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: mockRow, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.getTokenByToken("abcdef0123456789");
    expect(result).toEqual({
      token: "abcdef0123456789",
      tournamentSlug: "bambinicup-2026",
    });
  });

  it("should return null for non-existent token", async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.getTokenByToken("invalid00000000");
    expect(result).toBeNull();
  });

  it("should return null on Supabase error", async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: null,
        error: new Error("Connection failed"),
      }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.getTokenByToken("abcdef0123456789");
    expect(result).toBeNull();
  });

  it("should return null for invalid format", async () => {
    const result = await GuestTokenService.getTokenByToken("INVALID000000000");
    expect(result).toBeNull();
  });
});
