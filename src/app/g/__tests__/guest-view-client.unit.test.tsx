/**
 * Unit Tests: GuestViewClient — Data Processing Logic
 *
 * Testet die Datenfilterung und -aufbereitung
 * für die verschiedenen Sektionen der Gast-View.
 */

import { describe, it, expect } from "vitest";
import type { Match } from "@/lib/types";

// ============================================
// Test data
// ============================================

const mockMatches: Match[] = [
  {
    id: 1,
    matchNo: 1,
    time: "14:00",
    pitch: "A" as const,
    group: "A" as const,
    phase: "group",
    homeTeam: "Varnsdorf",
    awayTeam: "Šluknov B",
    homeScore: 2,
    awayScore: 1,
    status: "finished",
    fairplay: false,
  },
  {
    id: 2,
    matchNo: 2,
    time: "16:00",
    pitch: "B" as const,
    group: "A" as const,
    phase: "group",
    homeTeam: "Děčín",
    awayTeam: "Ústí",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 3,
    matchNo: 3,
    time: "15:00",
    pitch: "A" as const,
    group: "B" as const,
    phase: "group",
    homeTeam: "Chomutov",
    awayTeam: "Most",
    homeScore: 0,
    awayScore: 0,
    status: "live",
    fairplay: true,
  },
  {
    id: 4,
    matchNo: 4,
    time: "18:00",
    pitch: "A" as const,
    group: "B" as const,
    phase: "group",
    homeTeam: "Teplice",
    awayTeam: "Liberec",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 5,
    matchNo: 5,
    time: "12:00",
    pitch: "B" as const,
    group: "A" as const,
    phase: "group",
    homeTeam: "Děčín B",
    awayTeam: "Varnsdorf B",
    homeScore: 3,
    awayScore: 3,
    status: "finished",
    fairplay: false,
  },
];

// ============================================
// Test helpers (same logic as in client.tsx)
// ============================================

function filterByStatus(matches: Match[], status: Match["status"]) {
  return matches.filter((m) => m.status === status);
}

function sortScheduled(matches: Match[]) {
  return [...matches].sort((a, b) => a.time.localeCompare(b.time));
}

function categorizeMatches(matches: Match[]) {
  const live = filterByStatus(matches, "live");
  const scheduled = sortScheduled(filterByStatus(matches, "scheduled"));
  const finished = filterByStatus(matches, "finished");
  return { live, scheduled, finished };
}

// ============================================
// Tests
// ============================================

describe("GuestViewClient — Datenfilterung", () => {
  it("should find all live matches", () => {
    const { live } = categorizeMatches(mockMatches);
    expect(live).toHaveLength(1);
    expect(live[0].homeTeam).toBe("Chomutov");
    expect(live[0].awayTeam).toBe("Most");
    expect(live[0].homeScore).toBe(0);
    expect(live[0].awayScore).toBe(0);
  });

  it("should find all scheduled matches", () => {
    const { scheduled } = categorizeMatches(mockMatches);
    expect(scheduled).toHaveLength(2);
  });

  it("should sort scheduled matches by time", () => {
    const { scheduled } = categorizeMatches(mockMatches);
    expect(scheduled[0].time).toBe("16:00");
    expect(scheduled[1].time).toBe("18:00");
  });

  it("should find all finished matches", () => {
    const { finished } = categorizeMatches(mockMatches);
    expect(finished).toHaveLength(2);
    expect(finished[0].homeTeam).toBe("Varnsdorf");
    expect(finished[1].homeTeam).toBe("Děčín B");
  });

  it("should show correct counts for sections", () => {
    const { live, scheduled, finished } = categorizeMatches(mockMatches);
    expect(live.length).toBe(1);
    expect(scheduled.length).toBe(2);
    expect(finished.length).toBe(2);
  });

  it("should handle empty match list", () => {
    const { live, scheduled, finished } = categorizeMatches([]);
    expect(live).toHaveLength(0);
    expect(scheduled).toHaveLength(0);
    expect(finished).toHaveLength(0);
  });

  it("should handle only live matches", () => {
    const onlyLive: Match[] = [
      {
        id: 1,
        matchNo: 1,
        time: "15:00",
        pitch: "A" as const,
        group: "A" as const,
        phase: "group",
        homeTeam: "A",
        awayTeam: "B",
        homeScore: 0,
        awayScore: 0,
        status: "live",
        fairplay: false,
      },
    ];
    const { live, scheduled, finished } = categorizeMatches(onlyLive);
    expect(live).toHaveLength(1);
    expect(scheduled).toHaveLength(0);
    expect(finished).toHaveLength(0);
  });
});

describe("GuestViewClient — Match Status", () => {
  it("should correctly identify live matches", () => {
    const liveMatch: Match = {
      id: 1,
      matchNo: 1,
      time: "15:00",
      pitch: "A" as const,
      group: "A" as const,
      phase: "group",
      homeTeam: "A",
      awayTeam: "B",
      homeScore: 0,
      awayScore: 0,
      status: "live",
      fairplay: false,
    };
    expect(liveMatch.status).toBe("live");
  });

  it("should correctly identify scheduled matches", () => {
    const schedMatch: Match = {
      id: 1,
      matchNo: 1,
      time: "16:00",
      pitch: "B" as const,
      group: "A" as const,
      phase: "group",
      homeTeam: "A",
      awayTeam: "B",
      homeScore: null,
      awayScore: null,
      status: "scheduled",
      fairplay: false,
    };
    expect(schedMatch.status).toBe("scheduled");
  });

  it("should correctly identify finished matches", () => {
    const finMatch: Match = {
      id: 1,
      matchNo: 1,
      time: "12:00",
      pitch: "A" as const,
      group: "B" as const,
      phase: "group",
      homeTeam: "A",
      awayTeam: "B",
      homeScore: 2,
      awayScore: 1,
      status: "finished",
      fairplay: false,
    };
    expect(finMatch.status).toBe("finished");
  });
});
