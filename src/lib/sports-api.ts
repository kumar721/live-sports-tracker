import { EventEmitter } from "events";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  favoriteTeams,
  games,
  notificationPreferences,
  notifications,
  playByPlay,
  syncState,
  teams,
} from "@/db/schema";
import type { StreamUpdatePayload } from "./types";

const ESPN_ENDPOINTS: Record<string, string> = {
  nba: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard",
  wnba: "https://site.api.espn.com/apis/site/v2/sports/basketball/wnba/scoreboard",
  nfl: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard",
  epl: "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard",
  ucl: "https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard",
  mlb: "https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard",
  nhl: "https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard",
  ufc: "https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard",
  atp: "https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard",
  pga: "https://site.api.espn.com/apis/site/v2/sports/golf/pga/scoreboard",
};

declare global {
  // eslint-disable-next-line no-var
  var __sportsEventBus: EventEmitter | undefined;
  // eslint-disable-next-line no-var
  var __sportsLastTickAt: number | undefined;
}

export function getSportsEventBus(): EventEmitter {
  if (!globalThis.__sportsEventBus) {
    const bus = new EventEmitter();
    bus.setMaxListeners(100);
    globalThis.__sportsEventBus = bus;
  }
  return globalThis.__sportsEventBus;
}

interface EspnCompetitor {
  homeAway?: "home" | "away";
  score?: string;
  team?: { id?: string; abbreviation?: string; displayName?: string };
}

interface EspnEvent {
  id?: string;
  status?: {
    period?: number;
    displayClock?: string;
    type?: { state?: string; shortDetail?: string };
  };
  competitions?: Array<{
    competitors?: EspnCompetitor[];
  }>;
}

/**
 * Attempts to pull live scoreboard data from the public ESPN Site API (no API key needed).
 * Gracefully falls back to DB simulation when offline, blocked, or no matching live games exist.
 */
export async function syncFromEspnApi(): Promise<{
  provider: string;
  activeSource: "espn" | "sim";
  updatedGames: number;
  message: string;
}> {
  const mode = (process.env.SPORTS_API_PROVIDER ?? "auto").toLowerCase();
  if (mode === "demo") {
    return {
      provider: mode,
      activeSource: "sim",
      updatedGames: 0,
      message: "Running in demo simulation mode.",
    };
  }

  let updatedGames = 0;
  let reachable = false;

  try {
    const allTeams = await db.select().from(teams);
    const teamByExt = new Map<string, typeof teams.$inferSelect>();
    for (const t of allTeams) {
      if (t.externalId) teamByExt.set(`${t.leagueId}:${t.externalId}`, t);
    }

    for (const [leagueId, url] of Object.entries(ESPN_ENDPOINTS)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!res.ok) continue;
        reachable = true;
        const data = (await res.json()) as { events?: EspnEvent[] };
        const events = data.events ?? [];

        for (const ev of events) {
          const comp = ev.competitions?.[0];
          const home = comp?.competitors?.find((c) => c.homeAway === "home");
          const away = comp?.competitors?.find((c) => c.homeAway === "away");
          if (!home?.team?.id || !away?.team?.id) continue;

          const homeTeam = teamByExt.get(`${leagueId}:${home.team.id}`);
          const awayTeam = teamByExt.get(`${leagueId}:${away.team.id}`);
          if (!homeTeam || !awayTeam) continue;

          const existing = await db
            .select()
            .from(games)
            .where(
              and(
                eq(games.leagueId, leagueId),
                eq(games.homeTeamId, homeTeam.id),
                eq(games.awayTeamId, awayTeam.id)
              )
            )
            .limit(1);

          if (existing.length > 0) {
            const state = ev.status?.type?.state;
            const status =
              state === "in" ? "live" : state === "post" ? "final" : "scheduled";
            const homeScore = Number(home.score ?? existing[0].homeScore);
            const awayScore = Number(away.score ?? existing[0].awayScore);

            await db
              .update(games)
              .set({
                status,
                homeScore: Number.isFinite(homeScore) ? homeScore : existing[0].homeScore,
                awayScore: Number.isFinite(awayScore) ? awayScore : existing[0].awayScore,
                period: ev.status?.period ?? existing[0].period,
                clock: ev.status?.displayClock || ev.status?.type?.shortDetail || existing[0].clock,
                externalId: ev.id ?? existing[0].externalId,
                source: "espn",
                updatedAt: new Date(),
              })
              .where(eq(games.id, existing[0].id));
            updatedGames++;
          }
        }
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // Graceful fallback below
  }

  const activeSource: "espn" | "sim" = reachable && updatedGames > 0 ? "espn" : "sim";
  await db
    .insert(syncState)
    .values({
      key: "sports_api",
      value: {
        provider: mode,
        activeSource,
        lastSyncAt: new Date().toISOString(),
        reachable,
        updatedGames,
      },
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: syncState.key,
      set: {
        value: {
          provider: mode,
          activeSource,
          lastSyncAt: new Date().toISOString(),
          reachable,
          updatedGames,
        },
        updatedAt: new Date(),
      },
    });

  return {
    provider: mode,
    activeSource,
    updatedGames,
    message:
      activeSource === "espn"
        ? `Synced ${updatedGames} matchups from ESPN Sports API.`
        : "Live ESPN API unavailable or no matching slate; running real-time PostgreSQL simulation.",
  };
}

function advanceClock(leagueId: string, period: number, clock: string): { period: number; clock: string } {
  if (leagueId === "epl" || leagueId === "ucl" || leagueId === "rugby") {
    const mins = parseInt(clock.replace(/[^0-9]/g, ""), 10) || 45;
    const cap = leagueId === "rugby" ? 79 : 89;
    if (mins >= cap) return { period: 1, clock: "12'" };
    const next = mins + 1;
    const halfMark = leagueId === "rugby" ? 40 : 45;
    return { period: next <= halfMark ? 1 : 2, clock: `${next}'` };
  }
  if (leagueId === "mlb") {
    const isTop = clock.toUpperCase().startsWith("TOP");
    const nextInn = isTop ? period : period >= 9 ? 1 : period + 1;
    return { period: nextInn, clock: isTop ? `BOT ${period}` : `TOP ${nextInn}` };
  }
  if (leagueId === "ipl") {
    const match = clock.match(/(\d+)\.(\d+)/);
    let ov = match ? parseInt(match[1], 10) : 14;
    let ball = match ? parseInt(match[2], 10) : 0;
    ball += 1;
    if (ball >= 6) {
      ov += 1;
      ball = 0;
    }
    if (ov >= 20) return { period: 2, clock: "12.0 OV" };
    return { period: Math.max(1, period), clock: `${ov}.${ball} OV` };
  }
  if (leagueId === "f1") {
    const lap = parseInt(clock.replace(/[^0-9]/g, ""), 10) || 1;
    const nextLap = lap >= 57 ? 15 : lap + 1;
    return { period: nextLap, clock: `LAP ${nextLap}/58` };
  }
  if (leagueId === "atp" || leagueId === "vnl") {
    const nextSet = Math.max(1, Math.min(5, period));
    const maxPts = leagueId === "vnl" ? 24 : 6;
    const g = ((parseInt(clock.split("-")[0]?.replace(/[^0-9]/g, "") ?? "4", 10) || 4) % maxPts) + 1;
    return { period: nextSet, clock: `SET ${nextSet} · ${g}-${Math.max(1, g - 2)}` };
  }
  if (leagueId === "bwf" || leagueId === "wtt") {
    const maxPts = leagueId === "bwf" ? 20 : 10;
    const nextGame = Math.max(1, Math.min(leagueId === "bwf" ? 3 : 5, period));
    const g = ((parseInt(clock.split("-")[0]?.replace(/[^0-9]/g, "") ?? "8", 10) || 8) % maxPts) + 1;
    return { period: nextGame, clock: `G${nextGame} · ${g}-${Math.max(1, g - 2)}` };
  }
  if (leagueId === "pga") {
    const hole = parseInt(clock.replace(/[^0-9]/g, ""), 10) || 12;
    const nextHole = hole >= 18 ? 10 : hole + 1;
    return { period: 4, clock: `THRU ${nextHole}` };
  }
  // NBA / WNBA / NFL / NHL / UFC / PKL / FIH MM:SS countdown
  const parts = clock.split(":");
  const totalSec = (parseInt(parts[0] ?? "5", 10) || 0) * 60 + (parseInt(parts[1] ?? "0", 10) || 0);
  const dec = leagueId === "nba" || leagueId === "wnba" || leagueId === "pkl" ? 18 : 24;
  const nextSec = totalSec - dec;
  const maxPeriods = leagueId === "nhl" ? 3 : leagueId === "ufc" ? 5 : leagueId === "pkl" ? 2 : 4;
  if (nextSec <= 0) {
    const nextPeriod = period >= maxPeriods ? 1 : period + 1;
    const reset = leagueId === "nhl" || leagueId === "pkl" ? "19:30" : leagueId === "ufc" ? "4:45" : leagueId === "nba" || leagueId === "wnba" ? "11:42" : "14:30";
    return { period: nextPeriod, clock: reset };
  }
  const m = Math.floor(nextSec / 60);
  const s = nextSec % 60;
  return { period: Math.max(1, period), clock: `${m}:${String(s).padStart(2, "0")}` };
}

const NBA_PLAYS = [
  { pts: 3, headline: "Triple from Downtown!", desc: "pulls up from beyond the arc and splashes home a deep three-pointer." },
  { pts: 2, headline: "Mid-Range Jumper", desc: "rises off the screen for a smooth fadeaway two." },
  { pts: 2, headline: "Fastbreak Slam!", desc: "pushes the pace in transition and finishes strong at the rim." },
  { pts: 1, headline: "Free Throw Good", desc: "steps to the stripe and calmly sinks the bonus shot." },
];

const NFL_PLAYS = [
  { pts: 7, headline: "Touchdown Drive!", desc: "strikes down the seam for a touchdown and extra point!" },
  { pts: 3, headline: "Field Goal Good", desc: "splits the uprights from 44 yards out to add three." },
];

const EPL_PLAYS = [
  { pts: 1, headline: "GOAL!", desc: "smashes a clinical right-footed finish inside the far post!" },
];

const NHL_PLAYS = [
  { pts: 1, headline: "GOAL — Wrist Shot!", desc: "rips a laser top-shelf off a crisp cross-ice feed!" },
  { pts: 1, headline: "Power Play Goal!", desc: "redirects a point shot through traffic into the net!" },
];

const IPL_PLAYS = [
  { pts: 4, headline: "FOUR! Crisp Cover Drive", desc: "threads the gap through extra cover for a sparkling boundary!" },
  { pts: 6, headline: "SIX! Out of the Park!", desc: "launches a towering maximum deep over long-on!" },
  { pts: 1, headline: "Quick Single", desc: "nudges it into mid-wicket and scampers through for one." },
];

const F1_PLAYS = [
  { pts: 1, headline: "DRS Overtake!", desc: "dives down the inside into Turn 4 to gain a crucial race position." },
  { pts: 2, headline: "Purple Sector!", desc: "blazes through the lap with a blistering fastest sector time." },
];

const UFC_PLAYS = [
  { pts: 1, headline: "Clean Combination!", desc: "lands a sharp jab-cross followed by a heavy leg kick." },
  { pts: 2, headline: "Takedown & Control", desc: "secures a double-leg takedown and advances to half guard." },
];

const ATP_PLAYS = [
  { pts: 1, headline: "ACE Down the T!", desc: "fires a scorching serve past the returner to hold serve." },
  { pts: 1, headline: "Forehand Winner!", desc: "rips a crosscourt passing shot right on the sideline." },
];

const PGA_PLAYS = [
  { pts: 1, headline: "BIRDIE!", desc: "rolls in a confident 14-foot putt to gain a stroke on the field." },
  { pts: 2, headline: "EAGLE!", desc: "sticks the approach close on the par-5 and drains the eagle putt!" },
];

const MLB_PLAYS = [
  { pts: 1, headline: "RBI Single!", desc: "lines a sharp single into left-center to drive in a runner." },
  { pts: 2, headline: "2-Run Homer!", desc: "launches a towering blast deep into the right-field bleachers!" },
];

const PKL_PLAYS = [
  { pts: 2, headline: "Multi-Point Raid!", desc: "tags two defenders on a swift hand-touch raid and dives safely back!" },
  { pts: 3, headline: "SUPER RAID!", desc: "breaks through a chain tackle and escapes to the midline for three huge points!" },
  { pts: 1, headline: "Super Tackle Defense", desc: "locks in a crisp thigh hold to earn a crucial defensive point." },
];

const VNL_PLAYS = [
  { pts: 1, headline: "Thunderous Spike!", desc: "crushes an unstoppable pipe attack straight down the back line!" },
  { pts: 1, headline: "Monster Block!", desc: "stuffs the outside hitter at the net to swing momentum!" },
];

const BWF_PLAYS = [
  { pts: 1, headline: "Jump Smash Winner!", desc: "unleashes a blistering crosscourt smash after a long rally!" },
  { pts: 1, headline: "Tight Net Tumble", desc: "plays a delicate spinning net shot that clips the tape and drops!" },
];

const WTT_PLAYS = [
  { pts: 1, headline: "Forehand Topspin!", desc: "blasts a heavy counter-loop winner deep to the corner." },
  { pts: 1, headline: "Backhand Flick Ace", desc: "snaps a sharp over-the-table banana flick off the receive!" },
];

const RUGBY_PLAYS = [
  { pts: 5, headline: "TRY Scored!", desc: "bursts through the defensive line and touches down near the posts!" },
  { pts: 3, headline: "Penalty Kick Good", desc: "splits the uprights from 38 meters out to add three." },
];

const FIH_PLAYS = [
  { pts: 1, headline: "Penalty Corner Goal!", desc: "rips a blistering drag-flick past the goalkeeper's glove!" },
  { pts: 1, headline: "Field Goal!", desc: "deflects a razor-sharp pass across the circle into the net!" },
];

const PLAYS_BY_LEAGUE: Record<string, typeof NBA_PLAYS> = {
  nba: NBA_PLAYS,
  wnba: NBA_PLAYS,
  nfl: NFL_PLAYS,
  epl: EPL_PLAYS,
  ucl: EPL_PLAYS,
  nhl: NHL_PLAYS,
  ipl: IPL_PLAYS,
  f1: F1_PLAYS,
  ufc: UFC_PLAYS,
  atp: ATP_PLAYS,
  pga: PGA_PLAYS,
  mlb: MLB_PLAYS,
  pkl: PKL_PLAYS,
  vnl: VNL_PLAYS,
  bwf: BWF_PLAYS,
  wtt: WTT_PLAYS,
  rugby: RUGBY_PLAYS,
  fih: FIH_PLAYS,
};

/**
 * Advances one live game realistically in PostgreSQL, logs play-by-play,
 * creates game-day notifications for users following either team,
 * and broadcasts the update to all connected SSE clients.
 */
export async function tickLiveGames(force = false): Promise<StreamUpdatePayload | null> {
  const now = Date.now();
  const minInterval = Number(process.env.LIVE_TICK_MS ?? 3500) - 400;
  if (!force && globalThis.__sportsLastTickAt && now - globalThis.__sportsLastTickAt < minInterval) {
    return null;
  }
  globalThis.__sportsLastTickAt = now;

  const liveGames = await db
    .select()
    .from(games)
    .where(eq(games.status, "live"));

  if (liveGames.length === 0) return null;

  const game = liveGames[Math.floor(Math.random() * liveGames.length)];
  const [homeTeam, awayTeam] = await Promise.all([
    db.select().from(teams).where(eq(teams.id, game.homeTeamId)).limit(1).then((r) => r[0]),
    db.select().from(teams).where(eq(teams.id, game.awayTeamId)).limit(1).then((r) => r[0]),
  ]);

  if (!homeTeam || !awayTeam) return null;

  const nextClock = advanceClock(game.leagueId, game.period, game.clock);
  const scoringChance =
    game.leagueId === "nba" || game.leagueId === "wnba" || game.leagueId === "ipl"
      ? 0.85
      : game.leagueId === "mlb" || game.leagueId === "nfl" || game.leagueId === "ufc" || game.leagueId === "f1"
        ? 0.45
        : 0.3;
  const didScore = force || Math.random() < scoringChance;
  const scoringIsHome = Math.random() < 0.5;
  const scoringTeam = scoringIsHome ? homeTeam : awayTeam;

  let homeScore = game.homeScore;
  let awayScore = game.awayScore;
  let createdPlay: StreamUpdatePayload["play"] | undefined;
  let isLeadChange = false;
  let notificationsCreated = 0;
  let affectedUserIds: string[] = [];

  const prevDiff = game.homeScore - game.awayScore;

  if (didScore) {
    const pool = PLAYS_BY_LEAGUE[game.leagueId] ?? NBA_PLAYS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    // Reset runaway simulation scores occasionally for realistic broadcast aesthetics
    if ((game.leagueId === "nba" || game.leagueId === "wnba") && (homeScore > 132 || awayScore > 132)) {
      homeScore = 88;
      awayScore = 86;
    } else if (game.leagueId === "nfl" && (homeScore > 48 || awayScore > 48)) {
      homeScore = 21;
      awayScore = 20;
    } else if ((game.leagueId === "epl" || game.leagueId === "ucl" || game.leagueId === "nhl") && (homeScore > 6 || awayScore > 6)) {
      homeScore = 1;
      awayScore = 1;
    } else if (game.leagueId === "ipl" && (homeScore > 228 || awayScore > 228)) {
      homeScore = 152;
      awayScore = 148;
    } else if (game.leagueId === "mlb" && (homeScore > 12 || awayScore > 12)) {
      homeScore = 4;
      awayScore = 3;
    } else if (game.leagueId === "atp" && (homeScore > 4 || awayScore > 4)) {
      homeScore = 2;
      awayScore = 1;
    } else if (game.leagueId === "pga" && (homeScore > 24 || awayScore > 24)) {
      homeScore = 12;
      awayScore = 11;
    }

    if (scoringIsHome) homeScore += chosen.pts;
    else awayScore += chosen.pts;

    const newDiff = homeScore - awayScore;
    isLeadChange = (prevDiff <= 0 && newDiff > 0) || (prevDiff >= 0 && newDiff < 0);

    const lastSeqRows = await db
      .select({ sequence: playByPlay.sequence })
      .from(playByPlay)
      .where(eq(playByPlay.gameId, game.id))
      .orderBy(desc(playByPlay.sequence))
      .limit(1);
    const nextSeq = (lastSeqRows[0]?.sequence ?? 0) + 1;

    const eventType =
      game.leagueId === "epl"
        ? "goal"
        : game.leagueId === "nfl" && chosen.pts === 7
          ? "td"
          : isLeadChange
            ? "lead_change"
            : "score";

    const [inserted] = await db
      .insert(playByPlay)
      .values({
        gameId: game.id,
        sequence: nextSeq,
        period: nextClock.period,
        clock: nextClock.clock,
        teamId: scoringTeam.id,
        eventType,
        headline: isLeadChange
          ? `LEAD CHANGE — ${scoringTeam.abbreviation} ${chosen.headline}`
          : `${scoringTeam.abbreviation} ${chosen.headline}`,
        description: `${scoringTeam.city} ${scoringTeam.name} ${chosen.desc} (${awayTeam.abbreviation} ${awayScore} – ${homeTeam.abbreviation} ${homeScore})`,
        homeScore,
        awayScore,
        isScoring: true,
      })
      .returning();

    createdPlay = {
      id: inserted.id,
      gameId: inserted.gameId,
      sequence: inserted.sequence,
      period: inserted.period,
      clock: inserted.clock,
      teamId: inserted.teamId,
      eventType: inserted.eventType,
      headline: inserted.headline,
      description: inserted.description,
      homeScore: inserted.homeScore,
      awayScore: inserted.awayScore,
      isScoring: inserted.isScoring,
      createdAt: inserted.createdAt.toISOString(),
    };

    // Create notifications for users following either team
    const favUsers = await db
      .select({
        userId: favoriteTeams.userId,
        teamId: favoriteTeams.teamId,
        alertsEnabled: favoriteTeams.alertsEnabled,
      })
      .from(favoriteTeams)
      .where(
        and(
          inArray(favoriteTeams.teamId, [homeTeam.id, awayTeam.id]),
          eq(favoriteTeams.alertsEnabled, true)
        )
      );

    if (favUsers.length > 0) {
      const uniqueUserIds = Array.from(new Set(favUsers.map((f) => f.userId)));
      const prefsRows = await db
        .select()
        .from(notificationPreferences)
        .where(inArray(notificationPreferences.userId, uniqueUserIds));
      const prefsMap = new Map(prefsRows.map((p) => [p.userId, p]));

      const notifType = isLeadChange ? "lead_change" : "score";
      const toInsert = uniqueUserIds
        .filter((uid) => {
          const prefs = prefsMap.get(uid);
          if (!prefs) return true;
          return isLeadChange ? prefs.leadChangeAlerts : prefs.scoreAlerts;
        })
        .map((uid) => {
          const matchedTeam =
            favUsers.find((f) => f.userId === uid && f.teamId === scoringTeam.id)?.teamId ??
            favUsers.find((f) => f.userId === uid)?.teamId ??
            scoringTeam.id;
          return {
            userId: uid,
            teamId: matchedTeam,
            gameId: game.id,
            type: notifType,
            title: isLeadChange
              ? `Lead Change: ${awayTeam.abbreviation} @ ${homeTeam.abbreviation}`
              : `${scoringTeam.name} Score Update`,
            body: `${scoringTeam.abbreviation} ${chosen.headline} ${awayTeam.abbreviation} ${awayScore}–${homeTeam.abbreviation} ${homeScore} (${nextClock.clock})`,
            isRead: false,
          };
        });

      if (toInsert.length > 0) {
        await db.insert(notifications).values(toInsert);
        notificationsCreated = toInsert.length;
        affectedUserIds = toInsert.map((n) => n.userId);
      }
    }
  }

  const diff = homeScore - awayScore;
  const scale = game.leagueId === "nba" ? 3.0 : game.leagueId === "nfl" ? 4.5 : game.leagueId === "epl" ? 18 : 12;
  const homeWinProb = Math.max(8, Math.min(92, Math.round(50 + diff * scale)));

  const lineScores = {
    home: [...(game.lineScores?.home ?? [])],
    away: [...(game.lineScores?.away ?? [])],
  };
  if (didScore) {
    const pIdx = Math.max(0, nextClock.period - 1);
    while (lineScores.home.length <= pIdx) lineScores.home.push(0);
    while (lineScores.away.length <= pIdx) lineScores.away.push(0);
    if (scoringIsHome) lineScores.home[pIdx] += homeScore - game.homeScore;
    else lineScores.away[pIdx] += awayScore - game.awayScore;
  }

  const updatedAt = new Date();
  await db
    .update(games)
    .set({
      homeScore,
      awayScore,
      period: nextClock.period,
      clock: nextClock.clock,
      homeWinProb,
      lineScores,
      updatedAt,
    })
    .where(eq(games.id, game.id));

  const payload: StreamUpdatePayload = {
    type: "game_update",
    timestamp: updatedAt.toISOString(),
    source: game.source,
    gameId: game.id,
    game: {
      id: game.id,
      leagueId: game.leagueId,
      status: game.status,
      homeScore,
      awayScore,
      period: nextClock.period,
      clock: nextClock.clock,
      homeWinProb,
      lineScores,
      updatedAt: updatedAt.toISOString(),
    },
    play: createdPlay,
    scoringTeamId: didScore ? scoringTeam.id : null,
    isLeadChange,
    affectedUserIds,
    notificationsCreated,
  };

  getSportsEventBus().emit("update", payload);
  return payload;
}
