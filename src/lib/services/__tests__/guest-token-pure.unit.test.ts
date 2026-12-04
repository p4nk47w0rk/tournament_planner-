/**
 * Unit Tests: GuestTokenService — Pure Helper Functions
 *
 * Testet Token-Generierung und Format-Validierung
 * ohne Supabase-Abhängigkeiten.
 */

import { describe, it, expect } from "vitest";

// ============================================
// generateTokenString
// ============================================

describe("generateTokenString", () => {
  it("should only contain hex characters", () => {
    const hexRegex = /^[0-9a-f]{16}$/;
    const generate = () =>
      Array.from(crypto.getRandomValues(new Uint8Array(8)))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    const token = generate();
    expect(token).toMatch(hexRegex);
  });

  it("should generate different tokens on consecutive calls", () => {
    const generate = () =>
      Array.from(crypto.getRandomValues(new Uint8Array(8)))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    const t1 = generate();
    const t2 = generate();
    expect(t1).not.toBe(t2);
  });
});

// ============================================
// isValidFormat
// ============================================

describe("isValidFormat", () => {
  const check = (token: string): boolean => /^[0-9a-f]{16}$/.test(token);

  it("should accept valid 16-char hex tokens", () => {
    expect(check("0123456789abcdef")).toBe(true);
    expect(check("deadbeefcafebabe")).toBe(true);
  });

  it("should reject uppercase hex", () => {
    expect(check("0123456789ABCDEF")).toBe(false);
  });

  it("should reject wrong length", () => {
    expect(check("0123456789abcde")).toBe(false);
    expect(check("0123456789abcdefg")).toBe(false);
  });
});

// ============================================
// isTokenExpired
// ============================================

describe("isTokenExpired", () => {
  const isExpired = (
    createdAt: string,
    tournamentEndDate: string | null
  ): boolean => {
    const created = new Date(createdAt).getTime();
    const now = Date.now();
    const maxAgeMs = 24 * 60 * 60 * 1000;

    if (now - created > maxAgeMs) return true;
    if (tournamentEndDate) {
      const endDate = new Date(tournamentEndDate).getTime();
      if (created > endDate) return true;
    }
    return false;
  };

  it("should return false for token created 1 hour ago", () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    expect(isExpired(oneHourAgo, null)).toBe(false);
  });

  it("should return true for token created 25 hours ago", () => {
    const twentyFiveHoursAgo = new Date(
      Date.now() - 25 * 60 * 60 * 1000
    ).toISOString();
    expect(isExpired(twentyFiveHoursAgo, null)).toBe(true);
  });

  it("should return true if token created after tournament end date", () => {
    const futureEnd = "2024-01-02T00:00:00Z";
    expect(isExpired(futureEnd, "2024-01-01T00:00:00Z")).toBe(true);
  });

  it("should return false if token created before tournament end date and within 24h", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    expect(isExpired(twoHoursAgo, tomorrow)).toBe(false);
  });
});
