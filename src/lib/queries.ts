import { and, desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/ensure-db";
import {
  favoriteTeams,
  games,
  leagues,
  notifications,
  notificationPreferences,
  playByPlay,
  players,
  teams,
} from "@/db/schema";
import type {
  GameDTO,
  LeagueDTO,
  NotificationDTO,
  NotificationPrefsDTO,
  PlayEventDTO,
  PlayerDTO,
  TeamDTO,
} from "./types";

export async function getLeagues(): Promise<LeagueDTO[]> {
  await ensureDatabaseReady();
  return db.select().from(leagues);
}

export async function getFavoriteTeamIds(userId: string | null): Promise<Map<string, boolean>> {
  const map = new Map<string, boolean>();
  if (!userId) return map;
  const rows = await db
    .select({
      teamId: favoriteTeams.teamId,
      alertsEnabled: favoriteTeams.alertsEnabled,
    })
    .from(favoriteTeams)
    .where(eq(favoriteTeams.userId, userId));
  for (const r of rows) {
    map.set(r.teamId, r.alertsEnabled);
  }
  return map;
}

function mapTeam(row: typeof teams.$inferSelect, favMap?: Map<string, boolean>): TeamDTO {
  return {
    id: row.id,
    leagueId: row.leagueId,
    name: row.name,
    city: row.city,
    abbreviation: row.abbreviation,
    conference: row.conference,
    division: row.division,
    primaryColor: row.primaryColor,
    secondaryColor: row.secondaryColor,
    logoUrl: row.logoUrl,
    venue: row.venue,
    wins: row.wins,
    losses: row.losses,
    ties: row.ties,
    points: row.points,
    pct: row.pct,
    homeRecord: row.homeRecord,
    awayRecord: row.awayRecord,
    last10: row.last10,
    streak: row.streak,
    goalDiff: row.goalDiff,
    rank: row.rank,
    playoffNote: row.playoffNote,
    isFavorite: favMap ? favMap.has(row.id) : false,
    alertsEnabled: favMap ? (favMap.get(row.id) ?? false) : false,
  };
}

export async function getTeams(options?: {
  leagueId?: string;
  userId?: string | null;
}): Promise<TeamDTO[]> {
  await ensureDatabaseReady();
  const favMap = await getFavoriteTeamIds(options?.userId ?? null);
  const rows = options?.leagueId
    ? await db
        .select()
        .from(teams)
        .where(eq(teams.leagueId, options.leagueId))
        .orderBy(teams.conference, teams.rank)
    : await db.select().from(teams).orderBy(teams.leagueId, teams.conference, teams.rank);

  return rows.map((r) => mapTeam(r, favMap));
}

export async function getGames(options?: {
  leagueId?: string;
  status?: string;
  favoritesOnly?: boolean;
  userId?: string | null;
}): Promise<GameDTO[]> {
  await ensureDatabaseReady();
  const [leagueRows, teamRows, favMap] = await Promise.all([
    db.select().from(leagues),
    db.select().from(teams),
    getFavoriteTeamIds(options?.userId ?? null),
  ]);

  const leagueById = new Map(leagueRows.map((l) => [l.id, l]));
  const teamById = new Map(teamRows.map((t) => [t.id, mapTeam(t, favMap)]));

  const conditions = [];
  if (options?.leagueId && options.leagueId !== "all") {
    conditions.push(eq(games.leagueId, options.leagueId));
  }
  if (options?.status && options.status !== "all") {
    if (options.status === "live") {
      conditions.push(or(eq(games.status, "live"), eq(games.status, "halftime")));
    } else {
      conditions.push(eq(games.status, options.status));
    }
  }

  let gameRows = await (conditions.length > 0
    ? db
        .select()
        .from(games)
        .where(and(...conditions))
        .orderBy(games.startTime)
    : db.select().from(games).orderBy(games.startTime));

  if (options?.favoritesOnly) {
    gameRows = gameRows.filter(
      (g) => favMap.has(g.homeTeamId) || favMap.has(g.awayTeamId)
    );
  }

  const gameIds = gameRows.map((g) => g.id);
  const latestPlayMap = new Map<string, PlayEventDTO>();
  if (gameIds.length > 0) {
    const pbpRows = await db
      .select()
      .from(playByPlay)
      .where(inArray(playByPlay.gameId, gameIds))
      .orderBy(desc(playByPlay.sequence), desc(playByPlay.createdAt));

    for (const p of pbpRows) {
      if (!latestPlayMap.has(p.gameId)) {
        latestPlayMap.set(p.gameId, {
          id: p.id,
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
          createdAt: p.createdAt.toISOString(),
        });
      }
    }
  }

  const statusOrder: Record<string, number> = {
    live: 0,
    halftime: 1,
    scheduled: 2,
    final: 3,
  };

  return gameRows
    .map((g) => {
      const league = leagueById.get(g.leagueId);
      const homeTeam = teamById.get(g.homeTeamId);
      const awayTeam = teamById.get(g.awayTeamId);
      if (!homeTeam || !awayTeam || !league) return null;

      const dto: GameDTO = {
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
        lineScores: g.lineScores,
        teamStats: g.teamStats,
        playerStats: g.playerStats,
        source: g.source,
        updatedAt: g.updatedAt.toISOString(),
        hasFavorite: Boolean(homeTeam.isFavorite || awayTeam.isFavorite),
        latestPlay: latestPlayMap.get(g.id) ?? null,
      };
      return dto;
    })
    .filter((g): g is GameDTO => g !== null)
    .sort((a, b) => {
      const so = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
      if (so !== 0) return so;
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    });
}

export async function getGameById(
  gameId: string,
  userId?: string | null
): Promise<{ game: GameDTO; plays: PlayEventDTO[] } | null> {
  await ensureDatabaseReady();
  const [gameRow] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);
  if (!gameRow) return null;

  const [leagueRow, teamRows, favMap, pbpRows] = await Promise.all([
    db.select().from(leagues).where(eq(leagues.id, gameRow.leagueId)).limit(1),
    db
      .select()
      .from(teams)
      .where(or(eq(teams.id, gameRow.homeTeamId), eq(teams.id, gameRow.awayTeamId))),
    getFavoriteTeamIds(userId ?? null),
    db
      .select()
      .from(playByPlay)
      .where(eq(playByPlay.gameId, gameId))
      .orderBy(desc(playByPlay.sequence), desc(playByPlay.createdAt))
      .limit(40),
  ]);

  const league = leagueRow[0];
  const homeRaw = teamRows.find((t) => t.id === gameRow.homeTeamId);
  const awayRaw = teamRows.find((t) => t.id === gameRow.awayTeamId);
  if (!league || !homeRaw || !awayRaw) return null;

  const plays: PlayEventDTO[] = pbpRows.map((p) => ({
    id: p.id,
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
    createdAt: p.createdAt.toISOString(),
  }));

  const homeTeam = mapTeam(homeRaw, favMap);
  const awayTeam = mapTeam(awayRaw, favMap);

  return {
    game: {
      id: gameRow.id,
      leagueId: gameRow.leagueId,
      leagueShortName: league.shortName,
      leagueColor: league.logoColor,
      homeTeam,
      awayTeam,
      status: gameRow.status as GameDTO["status"],
      homeScore: gameRow.homeScore,
      awayScore: gameRow.awayScore,
      period: gameRow.period,
      clock: gameRow.clock,
      startTime: gameRow.startTime.toISOString(),
      venue: gameRow.venue,
      broadcast: gameRow.broadcast,
      homeWinProb: gameRow.homeWinProb,
      lineScores: gameRow.lineScores,
      teamStats: gameRow.teamStats,
      playerStats: gameRow.playerStats,
      source: gameRow.source,
      updatedAt: gameRow.updatedAt.toISOString(),
      hasFavorite: Boolean(homeTeam.isFavorite || awayTeam.isFavorite),
      latestPlay: plays[0] ?? null,
    },
    plays,
  };
}

export async function getPlayers(options?: {
  leagueId?: string;
  teamId?: string;
  search?: string;
  position?: string;
}): Promise<PlayerDTO[]> {
  await ensureDatabaseReady();
  const [playerRows, teamRows] = await Promise.all([
    options?.leagueId && options.leagueId !== "all"
      ? db.select().from(players).where(eq(players.leagueId, options.leagueId))
      : db.select().from(players),
    db.select().from(teams),
  ]);

  const teamById = new Map(teamRows.map((t) => [t.id, t]));
  const query = options?.search?.trim().toLowerCase() ?? "";
  const posFilter = options?.position?.trim().toLowerCase() ?? "";

  return playerRows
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
        stats: p.stats,
        gameLog: p.gameLog,
        isLeader: p.isLeader,
      } satisfies PlayerDTO;
    })
    .filter((p): p is PlayerDTO => {
      if (!p) return false;
      if (options?.teamId && p.teamId !== options.teamId) return false;
      if (posFilter && posFilter !== "all" && !p.position.toLowerCase().includes(posFilter)) {
        return false;
      }
      if (query) {
        const hay = `${p.name} ${p.teamName} ${p.teamCity} ${p.teamAbbr} ${p.position}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
}

export async function getUserNotifications(userId: string): Promise<{
  notifications: NotificationDTO[];
  unreadCount: number;
  preferences: NotificationPrefsDTO;
}> {
  const [notifRows, teamRows, prefRows] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(35),
    db.select().from(teams),
    db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId))
      .limit(1),
  ]);

  const teamById = new Map(teamRows.map((t) => [t.id, t]));
  const items: NotificationDTO[] = notifRows.map((n) => {
    const team = n.teamId ? teamById.get(n.teamId) : null;
    return {
      id: n.id,
      teamId: n.teamId,
      gameId: n.gameId,
      type: n.type,
      title: n.title,
      body: n.body,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
      teamAbbr: team?.abbreviation ?? null,
      teamColor: team?.primaryColor ?? null,
    };
  });

  const unreadCount = items.filter((i) => !i.isRead).length;
  const pref = prefRows[0];

  return {
    notifications: items,
    unreadCount,
    preferences: {
      scoreAlerts: pref?.scoreAlerts ?? true,
      gameStartAlerts: pref?.gameStartAlerts ?? true,
      finalScoreAlerts: pref?.finalScoreAlerts ?? true,
      leadChangeAlerts: pref?.leadChangeAlerts ?? true,
      newsAlerts: pref?.newsAlerts ?? false,
    },
  };
}
