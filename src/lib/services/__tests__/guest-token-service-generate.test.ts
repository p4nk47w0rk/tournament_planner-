/**
 * Unit Tests: GuestTokenService.generateToken
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GuestTokenService } from "../guest-token-service";

const mockSupabase = { from: vi.fn() };
vi.mock("@/lib/supabase/client", () => ({ createClient: () => mockSupabase }));

describe("GuestTokenService.generateToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("should generate a 16-character hex token", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
    };
    const chain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: mockRow, error: null }),
    };
    mockSupabase.from.mockReturnValue(chain);

    const result = await GuestTokenService.generateToken("test-cup");
    expect(result.token).toHaveLength(16);
    expect(result.token).toMatch(/^[0-9a-f]{16}$/);
  });

  it("should retry on collision (token already exists)", async () => {
    const collisionResult = { data: null, error: { code: "23505" } };
    const collisionChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue(collisionResult),
    };
    const successRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
    };
    const successChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: successRow, error: null }),
    };
    mockSupabase.from
      .mockReturnValueOnce(collisionChain)
      .mockReturnValueOnce(successChain);

    const result = await GuestTokenService.generateToken("test-cup");
    expect(result.token).toHaveLength(16);
  });

  it("should throw on non-unique error after max retries", async () => {
    const collisionResult = { data: null, error: { code: "23505" } };
    const collisionChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue(collisionResult),
    };
    for (let i = 0; i < 10; i++) {
      mockSupabase.from.mockReturnValue(collisionChain);
    }
    await expect(GuestTokenService.generateToken("test-cup")).rejects.toThrow(
      "Failed to generate unique token"
    );
  });
});
