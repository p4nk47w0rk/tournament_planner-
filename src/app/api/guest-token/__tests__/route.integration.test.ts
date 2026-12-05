/**
 * Integration Tests: POST /api/guest-token
 *
 * Testet die API Route OHNE GuestTokenService-Mock —
 * nur Supabase-Client ist gemockt.
 * Damit wird die volle Kette geprüft:
 *   Request → Route → Server-Client (Cookie Auth) → GuestTokenService → Supabase
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

// ============================================
// Supabase-Client mock (für createClient)
// ============================================

const mockSupabase = {
  from: vi.fn(),
  auth: {
    getUser: vi.fn().mockResolvedValue({ data: { user: { id: "test-user" } } }),
  },
};
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => Promise.resolve(mockSupabase),
}));

// Import after Supabase mock setup
import { POST } from "../route";

function createMockRequest(body: unknown): NextRequest {
  return {
    json: () => Promise.resolve(body),
  } as NextRequest;
}

// ============================================
// Helper: mock supabase chain
// ============================================

function mockSuccessChain(mockRow: Record<string, unknown>) {
  const singleResult = { data: mockRow, error: null };
  const chain = {
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(singleResult),
  };
  mockSupabase.from.mockReturnValue(chain);
  return chain;
}

// ============================================
// Tests
// ============================================

describe("POST /api/guest-token — Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 400 when slug is missing", async () => {
    const request = createMockRequest({});

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("slug ist erforderlich");
  });

  it("should return token data on success", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
      archived_at: null,
    };
    mockSuccessChain(mockRow);

    const request = createMockRequest({ slug: "test-cup" });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.token).toBe("abcdef0123456789");
    expect(data.tournamentSlug).toBe("test-cup");
    expect(data.url).toBe("/g/abcdef0123456789");
  });

  it("should return 500 on Supabase error", async () => {
    mockSupabase.from.mockReturnValue({
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi
        .fn()
        .mockResolvedValue({ data: null, error: { message: "DB error" } }),
    });

    const request = createMockRequest({ slug: "test-cup" });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe("Token konnte nicht generiert werden");
  });

  it("should call Supabase with correct table and data", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "bambinicup-2026",
      created_at: "2024-01-01T00:00:00Z",
      archived_at: null,
    };
    const chain = mockSuccessChain(mockRow);

    const request = createMockRequest({ slug: "bambinicup-2026" });

    await POST(request);

    // Verify Supabase table was queried
    expect(mockSupabase.from).toHaveBeenCalledWith("tournament_guest_tokens");

    // Verify insert payload — token is random, slug must match
    const insertCall = chain.insert.mock.calls[0][0];
    expect(insertCall).toEqual([
      expect.objectContaining({ tournament_slug: "bambinicup-2026" }),
    ]);
    expect(insertCall[0].token).toMatch(/^[0-9a-f]{16}$/);

    // Verify select + single were called
    expect(chain.select).toHaveBeenCalled();
    expect(chain.single).toHaveBeenCalled();
  });

  it("should handle UNIQUE constraint violation (collision retry)", async () => {
    const collisionChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi
        .fn()
        .mockResolvedValue({ data: null, error: { code: "23505" } }),
    };
    const successRow = {
      id: 2,
      token: "fedcba9876543210",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
      archived_at: null,
    };
    const successChain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: successRow, error: null }),
    };

    // First call → collision, second call → success
    mockSupabase.from
      .mockReturnValueOnce(collisionChain)
      .mockReturnValueOnce(successChain);

    const request = createMockRequest({ slug: "test-cup" });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.token).toBe("fedcba9876543210");
    expect(data.token).toHaveLength(16);
  });

  it("should generate valid 16-char hex tokens", async () => {
    const mockRow = {
      id: 1,
      token: "abcdef0123456789",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
      archived_at: null,
    };
    mockSuccessChain(mockRow);

    const request = createMockRequest({ slug: "test-cup" });
    const response = await POST(request);
    const data = await response.json();

    expect(data.token).toMatch(/^[0-9a-f]{16}$/);
  });

  it("should generate unique tokens across multiple calls", async () => {
    const mockRow = {
      id: 1,
      token: "aaaa000011112222",
      tournament_slug: "test-cup",
      created_at: "2024-01-01T00:00:00Z",
      archived_at: null,
    };

    // Setup two separate chains — first call → chain1, subsequent → chain2
    const chain1 = mockSuccessChain(mockRow);
    const chain2 = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: mockRow, error: null }),
    };
    mockSupabase.from.mockReturnValueOnce(chain1).mockReturnValue(chain2);

    await POST(createMockRequest({ slug: "test-cup" }));
    await POST(createMockRequest({ slug: "test-cup" }));

    // Verify two different tokens were generated (random, but must differ)
    const token1 = chain1.insert.mock.calls[0][0][0].token;
    const token2 = chain2.insert.mock.calls[0][0][0].token;
    expect(token1).not.toBe(token2);
    expect(token1).toMatch(/^[0-9a-f]{16}$/);
    expect(token2).toMatch(/^[0-9a-f]{16}$/);
  });
});
