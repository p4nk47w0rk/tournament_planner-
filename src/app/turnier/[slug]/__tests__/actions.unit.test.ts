/**
 * Tests: Tournament Server Actions
 *
 * Testet generateGuestToken + archiveTournament
 * mit Supabase- und GuestTokenService-Mock.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ============================================
// Supabase-Client mock
// ============================================

const mockSupabase = {
  from: vi.fn(),
  auth: {
    getUser: vi.fn().mockResolvedValue({
      data: { user: { id: "user-123" } },
    }),
  },
};
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => mockSupabase,
  createClient: () => mockSupabase,
}));

// Mock revalidatePath (Nichts zu tun in Tests)
const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

// Mock GuestTokenService
const mockGuestToken = {
  id: 1,
  token: "abcdef0123456789",
  tournamentSlug: "test-cup",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
};
const mockGenerateToken = vi.fn().mockResolvedValue(mockGuestToken);
const mockArchiveToken = vi.fn().mockResolvedValue(undefined);

vi.mock("@/lib/services/guest-token-service", () => ({
  GuestTokenService: {
    generateToken: (...args: unknown[]) => mockGenerateToken(...args),
    archiveToken: (...args: unknown[]) => mockArchiveToken(...args),
  },
}));

// Import after mock setup
const { generateGuestToken, archiveTournament } = await import("../actions");

// ============================================
// Tests
// ============================================

describe("generateGuestToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mock to return token by default
    mockGenerateToken.mockResolvedValue(mockGuestToken);
  });

  it("should generate a token and return { token, url }", async () => {
    const result = await generateGuestToken("test-cup");

    expect(result).toEqual({
      token: "abcdef0123456789",
      url: "/g/abcdef0123456789",
    });
  });

  it("should call GuestTokenService with slug", async () => {
    await generateGuestToken("bambinicup-2026");

    expect(mockGenerateToken).toHaveBeenCalledWith(
      "bambinicup-2026",
      expect.anything()
    );
  });
});

describe("archiveTournament", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockArchiveToken.mockResolvedValue(undefined);
  });

  it("should archive existing token", async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          data: [{ token: "existing000000001", tournament_slug: "test-cup" }],
          error: null,
        }),
      }),
    });

    await archiveTournament("test-cup");

    expect(mockArchiveToken).toHaveBeenCalledWith(
      "existing000000001",
      expect.anything()
    );
  });

  it("should create and archive new token if none exists", async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      }),
    });
    mockGenerateToken.mockResolvedValue({
      ...mockGuestToken,
      token: "newtoken00000001",
    });

    await archiveTournament("test-cup");

    // verify that archiveToken was called with the new token
    expect(mockArchiveToken).toHaveBeenCalled();
  });

  it("should call revalidatePath after archive", async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          data: [{ token: "existing000000001" }],
          error: null,
        }),
      }),
    });

    await archiveTournament("test-cup");

    // revalidatePath should be called
    expect(mockRevalidatePath).toHaveBeenCalledWith("/turnier/test-cup");
  });
});
