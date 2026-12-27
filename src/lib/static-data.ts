import {
  SEED_GAMES,
  SEED_LEAGUES,
  SEED_PLAY_BY_PLAY,
  SEED_PLAYERS,
  SEED_TEAMS,
} from "@/db/seed-data";
import {
  EXTRA_GAMES,
  EXTRA_LEAGUES,
  EXTRA_PLAY_BY_PLAY,
  EXTRA_PLAYERS,
  EXTRA_TEAMS,
} from "@/db/seed-extra-sports";
import {
  MORE_GAMES,
  MORE_LEAGUES,
  MORE_PLAY_BY_PLAY,
  MORE_PLAYERS,
  MORE_TEAMS,
} from "@/db/seed-more-sports";
import type {
  GameDTO,
  LeagueDTO,
  PlayEventDTO,
  PlayerDTO,
  StreamUpdatePayload,
  TeamDTO,
} from "./types";

export const IS_STATIC_MODE = process.env.NEXT_PUBLIC_STATIC_MODE === "true";

const ALL_LEAGUES = [...SEED_LEAGUES, ...EXTRA_LEAGUES, ...MORE_LEAGUES];
const ALL_TEAMS = [...SEED_TEAMS, ...EXTRA_TEAMS, ...MORE_TEAMS];
const ALL_PLAYERS = [...SEED_PLAYERS, ...EXTRA_PLAYERS, ...MORE_PLAYERS];
const ALL_GAMES = [...SEED_GAMES, ...EXTRA_GAMES, ...MORE_GAMES];
const ALL_PLAY_BY_PLAY = [
  ...SEED_PLAY_BY_PLAY,
  ...EXTRA_PLAY_BY_PLAY,
  ...MORE_PLAY_BY_PLAY,
];

export const STATIC_DEMO_USER = {
  id: "demo-user",
  email: "demo@pulsescore.app",
  displayName: "Alex Rivera",
  favoriteLeague: "nba",
  timezone: "UTC",
  createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
};

export const STATIC_DEMO_FAVORITES = ["nba-bos", "nba-lal", "nfl-kc", "epl-ars", "mlb-lad", "ipl-mi", "pkl-pun"];

export function getStaticLeagues(): LeagueDTO[] {
  return ALL_LEAGUES.map((l) => ({ ...l }));
}

export function getStaticTeams(leagueId?: string): TeamDTO[] {
  return ALL_TEAMS.filter((t) => !leagueId || leagueId === "all" || t.leagueId === leagueId)
    .map((t) => ({
      id: t.id,
      leagueId: t.leagueId,
      name: t.name,
      city: t.city,
      abbreviation: t.abbreviation,
      conference: t.conference,
      division: t.division,
      primaryColor: t.primaryColor,
      secondaryColor: t.secondaryColor,
      logoUrl: t.logoUrl,
      venue: t.venue,
      wins: t.wins,
      losses: t.losses,
      ties: t.ties,
      points: t.points,
      pct: t.pct,
      homeRecord: t.homeRecord,
      awayRecord: t.awayRecord,
      last10: t.last10,
      streak: t.streak,
      goalDiff: t.goalDiff,
      rank: t.rank,
      playoffNote: t.playoffNote,
    }));
}

export function getStaticPlayers(leagueId?: string): PlayerDTO[] {
  const teamById = new Map(ALL_TEAMS.map((t) => [t.id, t]));
  return ALL_PLAYERS.filter((p) => !leagueId || leagueId === "all" || p.leagueId === leagueId)
    .map((p) => {
      const team = teamById.get(p.teamId);
      if (!team) return null;
      return {
        id: p.id,
        teamId: p.teamId,
        leagueId: p.leagueId,
        teamName: team.name,
        teamCity: team.city,
        teamAbbr: team.abbreviation,
        teamColor: team.primaryColor,
        teamSecondaryColor: team.secondaryColor,
        name: p.name,
        number: p.number,
        position: p.position,
        height: p.height,
        weight: p.weight,
        age: p.age,
        nationality: p.nationality,
        avatarColor: p.avatarColor,
        stats: p.stats as unknown as Record<string, string | number>,
        gameLog: p.gameLog,
        isLeader: p.isLeader,
      } satisfies PlayerDTO;
    })
    .filter((p): p is PlayerDTO => p !== null);
}

export function getStaticGames(): GameDTO[] {
  const leagueById = new Map(ALL_LEAGUES.map((l) => [l.id, l]));
  const teamById = new Map(getStaticTeams().map((t) => [t.id, t]));
  const latestPlayMap = new Map<string, PlayEventDTO>();

  for (const p of ALL_PLAY_BY_PLAY) {
    latestPlayMap.set(p.gameId, {
      id: `${p.gameId}-${p.sequence}`,
      gameId: p.gameId,
      sequence: p.sequence,
      period: p.period,
      clock: p.clock,
      teamId: p.teamId,
      eventType: p.eventType,
      headline: p.headline,
      description: p.description,
      homeScore: p.homeScore,
      awayScore: p.awayScore,
      isScoring: p.isScoring,
      createdAt: new Date().toISOString(),
    });
  }

  const order: Record<string, number> = { live: 0, halftime: 1, scheduled: 2, final: 3 };

  const result: GameDTO[] = [];
  for (const g of ALL_GAMES) {
    const league = leagueById.get(g.leagueId);
    const homeTeam = teamById.get(g.homeTeamId);
    const awayTeam = teamById.get(g.awayTeamId);
    if (!league || !homeTeam || !awayTeam) continue;
    result.push({
      id: g.id,
      leagueId: g.leagueId,
      leagueShortName: league.shortName,
      leagueColor: league.logoColor,
      homeTeam,
      awayTeam,
      status: g.status as GameDTO["status"],
      homeScore: g.homeScore,
      awayScore: g.awayScore,
      period: g.period,
      clock: g.clock,
      startTime: g.startTime.toISOString(),
      venue: g.venue,
      broadcast: g.broadcast,
      homeWinProb: g.homeWinProb,
      lineScores: { home: [...g.lineScores.home], away: [...g.lineScores.away] },
      teamStats: g.teamStats,
      playerStats: g.playerStats,
      source: "sim",
      updatedAt: new Date().toISOString(),
      latestPlay: latestPlayMap.get(g.id) ?? null,
    });
  }

  return result.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
}

export function getStaticGameById(id: string): { game: GameDTO; plays: PlayEventDTO[] } | null {
  const game = getStaticGames().find((g) => g.id === id);
  if (!game) return null;
  const plays: PlayEventDTO[] = ALL_PLAY_BY_PLAY.filter((p) => p.gameId === id)
    .sort((a, b) => b.sequence - a.sequence)
    .map((p) => ({
      id: `${p.gameId}-${p.sequence}`,
      gameId: p.gameId,
      sequence: p.sequence,
      period: p.period,
      clock: p.clock,
      teamId: p.teamId,
      eventType: p.eventType,
      headline: p.headline,
      description: p.description,
      homeScore: p.homeScore,
      awayScore: p.awayScore,
      isScoring: p.isScoring,
      createdAt: new Date().toISOString(),
    }));
  return { game, plays };
}

export function getStaticGameIds(): string[] {
  return ALL_GAMES.map((g) => g.id);
}

const PLAYS: Record<string, Array<{ pts: number; headline: string; desc: string }>> = {
  nba: [{ pts: 3, headline: "Triple from Downtown!", desc: "drills a deep three-pointer." }, { pts: 2, headline: "Fastbreak Finish!", desc: "throws down a thunderous dunk." }],
  wnba: [{ pts: 3, headline: "Logo 3!", desc: "splashes a clutch three-pointer." }, { pts: 2, headline: "Pull-Up Jumper", desc: "buries a smooth mid-range two." }],
  nfl: [{ pts: 7, headline: "Touchdown!", desc: "strikes in the end zone for 6 plus the kick!" }, { pts: 3, headline: "Field Goal Good", desc: "splits the uprights from 44 yards." }],
  epl: [{ pts: 1, headline: "GOAL!", desc: "slots home inside the far post!" }],
  ucl: [{ pts: 1, headline: "GOAL!", desc: "curls a clinical finish into the top corner!" }],
  nhl: [{ pts: 1, headline: "Power Play Goal!", desc: "fires a laser top-shelf past the goalie!" }],
  ipl: [{ pts: 4, headline: "FOUR!", desc: "threads the cover drive to the boundary!" }, { pts: 6, headline: "SIX!", desc: "launches a towering maximum over long-on!" }],
  pkl: [{ pts: 2, headline: "Multi-Point Raid!", desc: "tags two defenders and dives home!" }, { pts: 3, headline: "SUPER RAID!", desc: "escapes the chain tackle for 3 points!" }],
  vnl: [{ pts: 1, headline: "Monster Spike!", desc: "hammers a cross-court kill!" }],
  bwf: [{ pts: 1, headline: "Jump Smash!", desc: "finishes a long rally with a steep smash!" }],
  wtt: [{ pts: 1, headline: "Forehand Loop!", desc: "snaps a counter-loop winner off the bounce!" }],
  rugby: [{ pts: 5, headline: "TRY!", desc: "crashes over the try line!" }, { pts: 3, headline: "Penalty Kick", desc: "nails the kick between the posts." }],
  fih: [{ pts: 1, headline: "Drag-Flick Goal!", desc: "buries the penalty corner top-left!" }],
  f1: [{ pts: 1, headline: "DRS Overtake!", desc: "dives down the inside to gain a place!" }],
  ufc: [{ pts: 1, headline: "Clean Combo!", desc: "lands a crisp jab-cross and leg kick!" }],
  atp: [{ pts: 1, headline: "ACE!", desc: "fires a 132 mph serve down the T!" }],
  pga: [{ pts: 1, headline: "BIRDIE!", desc: "rolls in an 18-foot putt!" }],
  mlb: [{ pts: 1, headline: "RBI Single!", desc: "lines one into left-center!" }, { pts: 2, headline: "2-Run HR!", desc: "crushes one deep to right field!" }],
};

export function createStaticTick(games: GameDTO[]): { updatedGames: GameDTO[]; payload: StreamUpdatePayload } | null {
  const live = games.filter((g) => g.status === "live");
  if (live.length === 0) return null;
  const target = live[Math.floor(Math.random() * live.length)];
  const pool = PLAYS[target.leagueId] ?? PLAYS.nba;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const isHome = Math.random() < 0.5;
  const scoringTeam = isHome ? target.homeTeam : target.awayTeam;
  const prevDiff = target.homeScore - target.awayScore;

  let homeScore = target.homeScore + (isHome ? chosen.pts : 0);
  let awayScore = target.awayScore + (isHome ? 0 : chosen.pts);
  if ((target.leagueId === "nba" || target.leagueId === "wnba") && (homeScore > 130 || awayScore > 130)) {
    homeScore = 92; awayScore = 90;
  } else if (target.leagueId === "ipl" && (homeScore > 225 || awayScore > 225)) {
    homeScore = 158; awayScore = 154;
  } else if ((target.leagueId === "epl" || target.leagueId === "ucl" || target.leagueId === "nhl" || target.leagueId === "fih") && (homeScore > 6 || awayScore > 6)) {
    homeScore = 1; awayScore = 1;
  } else if ((target.leagueId === "atp" || target.leagueId === "vnl" || target.leagueId === "bwf" || target.leagueId === "wtt") && (homeScore > 4 || awayScore > 4)) {
    homeScore = 2; awayScore = 1;
  }

  const newDiff = homeScore - awayScore;
  const isLeadChange = (prevDiff <= 0 && newDiff > 0) || (prevDiff >= 0 && newDiff < 0);
  const nowIso = new Date().toISOString();
  const play: PlayEventDTO = {
    id: `${target.id}-${Date.now()}`,
    gameId: target.id,
    sequence: Date.now(),
    period: target.period,
    clock: target.clock,
    teamId: scoringTeam.id,
    eventType: isLeadChange ? "lead_change" : "score",
    headline: isLeadChange
      ? `LEAD CHANGE — ${scoringTeam.abbreviation} ${chosen.headline}`
      : `${scoringTeam.abbreviation} ${chosen.headline}`,
    description: `${scoringTeam.city} ${scoringTeam.name} ${chosen.desc} (${target.awayTeam.abbreviation} ${awayScore} – ${target.homeTeam.abbreviation} ${homeScore})`,
    homeScore,
    awayScore,
    isScoring: true,
    createdAt: nowIso,
  };

  const homeWinProb = Math.max(10, Math.min(90, Math.round(50 + newDiff * 4)));
  const updatedGames = games.map((g) =>
    g.id === target.id
      ? { ...g, homeScore, awayScore, homeWinProb, latestPlay: play, updatedAt: nowIso }
      : g
  );

  return {
    updatedGames,
    payload: {
      type: "game_update",
      timestamp: nowIso,
      source: "sim",
      gameId: target.id,
      game: {
        id: target.id,
        leagueId: target.leagueId,
        status: target.status,
        homeScore,
        awayScore,
        period: target.period,
        clock: target.clock,
        homeWinProb,
        lineScores: target.lineScores,
        updatedAt: nowIso,
      },
      play,
      scoringTeamId: scoringTeam.id,
      isLeadChange,
    },
  };
}
