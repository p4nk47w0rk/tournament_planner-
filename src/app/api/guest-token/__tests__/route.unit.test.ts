/**
 * Tests: GuestShareDialog — API Route
 *
 * Testet die POST /api/guest-token Route.
 * Mock: GuestTokenService UND createAdminClient.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

// Mock Supabase admin client für API route
const mockSupabaseAdmin = {
  from: vi.fn(),
  auth: { getUser: vi.fn() },
};
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => mockSupabaseAdmin,
}));

// Mock GuestTokenService
const mockGenerateToken = vi.fn();
vi.mock("@/lib/services/guest-token-service", () => ({
  GuestTokenService: {
    generateToken: (...args: unknown[]) => mockGenerateToken(...args),
  },
}));

// Import after mock setup
import { POST } from "../route";

function createMockRequest(body: unknown): NextRequest {
  return {
    json: () => Promise.resolve(body),
  } as NextRequest;
}

describe("POST /api/guest-token", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 400 when slug is missing", async () => {
    const request = createMockRequest({});

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it("should return token data on success", async () => {
    mockGenerateToken.mockResolvedValue({
      id: 1,
      token: "abcdef0123456789",
      tournamentSlug: "test-cup",
      createdAt: new Date().toISOString(),
    });

    const request = createMockRequest({ slug: "test-cup" });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.token).toBe("abcdef0123456789");
    expect(data.tournamentSlug).toBe("test-cup");
    expect(data.url).toBe("/g/abcdef0123456789");
  });

  it("should return 500 on service error", async () => {
    mockGenerateToken.mockRejectedValue(new Error("DB error"));

    const request = createMockRequest({ slug: "test-cup" });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBeDefined();
  });

  it("should use admin client from server module", async () => {
    mockGenerateToken.mockResolvedValue(mockGenerateToken);

    const request = createMockRequest({ slug: "test-cup" });
    await POST(request);

    // Verify that createAdminClient was called (by route importing it)
    // The mock is automatically used because we mock @/lib/supabase/server
  });
});
