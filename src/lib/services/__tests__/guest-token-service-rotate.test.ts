/**
 * Unit Tests: GuestTokenService.rotateToken
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GuestTokenService } from "../guest-token-service";

const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({ createClient: () => mockSupabase }));

describe("GuestTokenService.rotateToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should generate a new token for the same slug", async () => {
    const oldRow = {
      id: 1,
      token: "1111111111111111",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
    };
    const newRow = {
      id: 2,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: new Date().toISOString(),
    };
    const findChain: {
      data: unknown;
      error: unknown | null;
      select: ReturnType<typeof vi.fn>;
      eq: ReturnType<typeof vi.fn>;
      single: ReturnType<typeof vi.fn>;
    } = {
      data: [oldRow],
      error: null,
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: [oldRow], error: null }),
    };
    const insertChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: newRow, error: null }),
    };
    let callCount = 0;
    mockSupabase.from.mockImplementation(() => {
      callCount++;
      return callCount === 1 ? findChain : insertChain;
    });

    const result = await GuestTokenService.rotateToken("test-cup");
    expect(result.token).toBe(newRow.token);
  });

  it("should throw error when no existing token found", async () => {
    const findChain: {
      data: unknown;
      error: unknown | null;
      select: ReturnType<typeof vi.fn>;
      eq: ReturnType<typeof vi.fn>;
      single: ReturnType<typeof vi.fn>;
    } = {
      data: [],
      error: null,
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: [], error: null }),
    };
    mockSupabase.from.mockReturnValue(findChain);
    await expect(GuestTokenService.rotateToken("test-cup")).rejects.toThrow(
      "No existing token found"
    );
  });
});
