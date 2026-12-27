import type { GameLogEntry, PlayerBoxScore, TeamStatRow } from "@/db/schema";

export interface LeagueDTO {
  id: string;
  name: string;
  shortName: string;
  sport: string;
  season: string;
  logoColor: string;
  standingsUnit: string;
  periodLabel: string;
  totalPeriods: number;
}

export interface TeamDTO {
  id: string;
  leagueId: string;
  name: string;
  city: string;
  abbreviation: string;
  conference: string;
  division: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl: string | null;
  venue: string;
  wins: number;
  losses: number;
  ties: number;
  points: number;
  pct: number;
  homeRecord: string;
  awayRecord: string;
  last10: string;
  streak: string;
  goalDiff: number;
  rank: number;
  playoffNote: string | null;
  isFavorite?: boolean;
  alertsEnabled?: boolean;
}

export interface GameDTO {
  id: string;
  leagueId: string;
  leagueShortName: string;
  leagueColor: string;
  homeTeam: TeamDTO;
  awayTeam: TeamDTO;
  status: "scheduled" | "live" | "halftime" | "final";
  homeScore: number;
  awayScore: number;
  period: number;
  clock: string;
  startTime: string;
  venue: string;
  broadcast: string;
  homeWinProb: number;
  lineScores: { home: number[]; away: number[] };
  teamStats: TeamStatRow[];
  playerStats: { home: PlayerBoxScore[]; away: PlayerBoxScore[] };
  source: string;
  updatedAt: string;
  hasFavorite?: boolean;
  latestPlay?: PlayEventDTO | null;
}

export interface PlayEventDTO {
  id: string;
  gameId: string;
  sequence: number;
  period: number;
  clock: string;
  teamId: string | null;
  eventType: string;
  headline: string;
  description: string;
  homeScore: number;
  awayScore: number;
  isScoring: boolean;
  createdAt: string;
}

export interface PlayerDTO {
  id: string;
  teamId: string;
  leagueId: string;
  teamName: string;
  teamCity: string;
  teamAbbr: string;
  teamColor: string;
  teamSecondaryColor: string;
  name: string;
  number: string;
  position: string;
  height: string;
  weight: string;
  age: number;
  nationality: string;
  avatarColor: string;
  stats: Record<string, number | string>;
  gameLog: GameLogEntry[];
  isLeader: boolean;
}

export interface UserDTO {
  id: string;
  email: string;
  displayName: string;
  favoriteLeague: string;
  timezone: string;
  createdAt: string;
}

export interface NotificationPrefsDTO {
  scoreAlerts: boolean;
  gameStartAlerts: boolean;
  finalScoreAlerts: boolean;
  leadChangeAlerts: boolean;
  newsAlerts: boolean;
}

export interface NotificationDTO {
  id: string;
  teamId: string | null;
  gameId: string | null;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  teamAbbr?: string | null;
  teamColor?: string | null;
}

export interface StreamUpdatePayload {
  type: "connected" | "game_update" | "heartbeat";
  timestamp: string;
  source?: string;
  gameId?: string;
  game?: {
    id: string;
    leagueId: string;
    status: string;
    homeScore: number;
    awayScore: number;
    period: number;
    clock: string;
    homeWinProb: number;
    lineScores: { home: number[]; away: number[] };
    updatedAt: string;
  };
  play?: PlayEventDTO;
  scoringTeamId?: string | null;
  isLeadChange?: boolean;
  affectedUserIds?: string[];
  notificationsCreated?: number;
}
