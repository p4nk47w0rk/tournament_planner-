/**
 * Unit Tests: GuestTokenService.validateToken
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GuestTokenService } from "../guest-token-service";

const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({ createClient: () => mockSupabase }));

describe("GuestTokenService.validateToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should return true for valid, recent token", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: new Date().toISOString(),
    };
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: mockRow, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.validateToken("abcdef0123456789");
    expect(result).toBe(true);
  });

  it("should return false for non-existent token", async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.validateToken("nonexistent0");
    expect(result).toBe(false);
  });

  it("should return false for expired token (>24h old)", async () => {
    const oldToken = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
    };
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: oldToken, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.validateToken("abcdef0123456789");
    expect(result).toBe(false);
  });

  it("should return false for invalid format", async () => {
    const result = await GuestTokenService.validateToken("INVALID000000000");
    expect(result).toBe(false);
  });

  it("should accept token within 24h window", async () => {
    const recentToken = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    };
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: recentToken, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);
    const result = await GuestTokenService.validateToken("abcdef0123456789");
    expect(result).toBe(true);
  });
});
