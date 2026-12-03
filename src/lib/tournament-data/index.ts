/**
 * Tournament Data — barrel re-export.
 *
 * All match data, teams, standings types, and groups.
 */

export type { Team, Match, StandingsRow } from "./types";
export { TEAMS } from "./teams";
export { INITIAL_MATCHES } from "./matches";
export { PLAYOFF_MATCHES, GROUP_A_TEAMS, GROUP_B_TEAMS } from "./playoffs";
