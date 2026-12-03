/**
 * Playoff matches — placeholder names set dynamically based on standings.
 * Group team arrays for lookup.
 */

import type { Match } from "./types";

export const GROUP_A_TEAMS = [
  "Varnsdorf",
  "Šluknov B",
  "Česká Lípa A",
  "Grossharthau",
  "Vilémov",
];
export const GROUP_B_TEAMS = [
  "SFA Jiřetín",
  "Neusalza",
  "Šluknov A",
  "Česká Lípa B",
  "Union Děčín",
];

// ============================================
// Playoff Matches (statisch für MVP)
// ============================================

// Platzhalter-Namen — werden später dynamisch basierend auf Gruppenstand gesetzt
export const PLAYOFF_MATCHES: Match[] = [
  // Play-in
  {
    id: 21,
    matchNo: 21,
    time: "12:15",
    pitch: "A",
    group: "A",
    phase: "play_in",
    homeTeam: "3. A",
    awayTeam: "4. A",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 22,
    matchNo: 22,
    time: "12:15",
    pitch: "B",
    group: "B",
    phase: "play_in",
    homeTeam: "3. B",
    awayTeam: "4. B",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },

  // Viertelfinale
  {
    id: 23,
    matchNo: 23,
    time: "12:45",
    pitch: "A",
    group: "A",
    phase: "quarterfinal",
    homeTeam: "1. A",
    awayTeam: "PI-Winner-2",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 24,
    matchNo: 24,
    time: "12:45",
    pitch: "B",
    group: "B",
    phase: "quarterfinal",
    homeTeam: "2. B",
    awayTeam: "PI-Winner-1",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 25,
    matchNo: 25,
    time: "13:00",
    pitch: "A",
    group: "A",
    phase: "quarterfinal",
    homeTeam: "1. B",
    awayTeam: "PI-Winner-1",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 26,
    matchNo: 26,
    time: "13:00",
    pitch: "B",
    group: "B",
    phase: "quarterfinal",
    homeTeam: "2. A",
    awayTeam: "PI-Winner-2",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },

  // Halbfinale
  {
    id: 27,
    matchNo: 27,
    time: "14:00",
    pitch: "A",
    group: "A",
    phase: "semifinal",
    homeTeam: "QF-Winner-1",
    awayTeam: "QF-Winner-2",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 28,
    matchNo: 28,
    time: "14:00",
    pitch: "B",
    group: "B",
    phase: "semifinal",
    homeTeam: "QF-Winner-3",
    awayTeam: "QF-Winner-4",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },

  // Finale + Platz 3
  {
    id: 29,
    matchNo: 29,
    time: "15:00",
    pitch: "A",
    group: "A",
    phase: "final",
    homeTeam: "SF-Winner-1",
    awayTeam: "SF-Winner-2",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
  {
    id: 30,
    matchNo: 30,
    time: "14:30",
    pitch: "B",
    group: "B",
    phase: "bronze",
    homeTeam: "SF-Loser-1",
    awayTeam: "SF-Loser-2",
    homeScore: null,
    awayScore: null,
    status: "scheduled",
    fairplay: false,
  },
];
