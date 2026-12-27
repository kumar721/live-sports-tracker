import { loadLocalEnv } from "./load-env";
loadLocalEnv();

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { db, pool } from "./index";
import { INIT_SQL } from "./init";
import {
  leagues,
  teams,
  players,
  games,
  playByPlay,
  users,
  favoriteTeams,
  notificationPreferences,
  notifications,
  syncState,
} from "./schema";
import {
  SEED_LEAGUES,
  SEED_TEAMS,
  SEED_PLAYERS,
  SEED_GAMES,
  SEED_PLAY_BY_PLAY,
} from "./seed-data";
import {
  EXTRA_LEAGUES,
  EXTRA_TEAMS,
  EXTRA_PLAYERS,
  EXTRA_GAMES,
  EXTRA_PLAY_BY_PLAY,
} from "./seed-extra-sports";
import {
  MORE_LEAGUES,
  MORE_TEAMS,
  MORE_PLAYERS,
  MORE_GAMES,
  MORE_PLAY_BY_PLAY,
} from "./seed-more-sports";

const ALL_LEAGUES = [...SEED_LEAGUES, ...EXTRA_LEAGUES, ...MORE_LEAGUES];
const ALL_TEAMS = [...SEED_TEAMS, ...EXTRA_TEAMS, ...MORE_TEAMS];
const ALL_PLAYERS = [...SEED_PLAYERS, ...EXTRA_PLAYERS, ...MORE_PLAYERS];
const ALL_GAMES = [...SEED_GAMES, ...EXTRA_GAMES, ...MORE_GAMES];
const ALL_PLAY_BY_PLAY = [...SEED_PLAY_BY_PLAY, ...EXTRA_PLAY_BY_PLAY, ...MORE_PLAY_BY_PLAY];

export async function runSeed() {
  const client = await pool.connect();
  try {
    await client.query(INIT_SQL);
  } finally {
    client.release();
  }

  for (const league of ALL_LEAGUES) {
    await db
      .insert(leagues)
      .values(league)
      .onConflictDoUpdate({
        target: leagues.id,
        set: {
          name: league.name,
          shortName: league.shortName,
          season: league.season,
          logoColor: league.logoColor,
          sport: league.sport,
          standingsUnit: league.standingsUnit,
          periodLabel: league.periodLabel,
          totalPeriods: league.totalPeriods,
        },
      });
  }

  for (const team of ALL_TEAMS) {
    await db
      .insert(teams)
      .values(team)
      .onConflictDoNothing({ target: teams.id });
  }

  for (const player of ALL_PLAYERS) {
    await db
      .insert(players)
      .values({
        ...player,
        stats: player.stats as unknown as Record<string, string | number>,
      })
      .onConflictDoNothing({ target: players.id });
  }

  for (const game of ALL_GAMES) {
    await db
      .insert(games)
      .values(game)
      .onConflictDoNothing({ target: games.id });
  }

  // Insert play-by-play per game if that game has no plays yet
  const pbpByGame = new Map<string, typeof ALL_PLAY_BY_PLAY>();
  for (const p of ALL_PLAY_BY_PLAY) {
    const arr = pbpByGame.get(p.gameId) ?? [];
    arr.push(p);
    pbpByGame.set(p.gameId, arr);
  }
  for (const [gameId, entries] of pbpByGame.entries()) {
    const existingGamePbp = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(playByPlay)
      .where(eq(playByPlay.gameId, gameId));
    if ((existingGamePbp[0]?.count ?? 0) === 0) {
      for (const p of entries) {
        await db.insert(playByPlay).values(p);
      }
    }
  }

  // Seed demo user
  const demoEmail = "demo@pulsescore.app";
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, demoEmail))
    .limit(1);

  let demoUserId: string;
  if (existingUser.length === 0) {
    const passwordHash = await bcrypt.hash("DemoPass123!", 10);
    const [created] = await db
      .insert(users)
      .values({
        email: demoEmail,
        displayName: "Alex Rivera",
        passwordHash,
        favoriteLeague: "nba",
        timezone: "UTC",
      })
      .returning();
    demoUserId = created.id;
  } else {
    demoUserId = existingUser[0].id;
  }

  await db
    .insert(notificationPreferences)
    .values({
      userId: demoUserId,
      scoreAlerts: true,
      gameStartAlerts: true,
      finalScoreAlerts: true,
      leadChangeAlerts: true,
      newsAlerts: true,
    })
    .onConflictDoNothing();

  const demoFavorites = ["nba-bos", "nba-lal", "nfl-kc", "epl-ars", "mlb-lad"];
  for (const teamId of demoFavorites) {
    await db
      .insert(favoriteTeams)
      .values({ userId: demoUserId, teamId, alertsEnabled: true })
      .onConflictDoNothing();
  }

  const existingNotifs = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(eq(notifications.userId, demoUserId));

  if ((existingNotifs[0]?.count ?? 0) === 0) {
    await db.insert(notifications).values([
      {
        userId: demoUserId,
        teamId: "nba-bos",
        gameId: "g-nba-bos-lal",
        type: "lead_change",
        title: "Celtics vs Lakers — Crunch Time!",
        body: "Jayson Tatum drained a step-back 3. Boston leads 98–95 with 4:18 left in Q4.",
        isRead: false,
      },
      {
        userId: demoUserId,
        teamId: "epl-ars",
        gameId: "g-epl-ars-liv",
        type: "score",
        title: "GOAL — Arsenal take the lead!",
        body: "Martin Odegaard volleyed home from a Bukayo Saka layoff. ARS 2–1 LIV (68').",
        isRead: false,
      },
      {
        userId: demoUserId,
        teamId: "nfl-kc",
        gameId: "g-nfl-kc-buf",
        type: "score",
        title: "Chiefs Touchdown — Kelce!",
        body: "Patrick Mahomes found Travis Kelce in the end zone. KC 24–21 BUF in Q3.",
        isRead: false,
      },
      {
        userId: demoUserId,
        teamId: "mlb-lad",
        gameId: "g-mlb-lad-nyy",
        type: "score",
        title: "Dodgers Lead — Ohtani RBI Double",
        body: "Shohei Ohtani doubled off the wall to put LA ahead 5–4 vs NYY in the 7th.",
        isRead: true,
      },
    ]);
  }

  await db
    .insert(syncState)
    .values({
      key: "sports_api",
      value: {
        provider: process.env.SPORTS_API_PROVIDER ?? "auto",
        activeSource: "sim",
        lastSyncAt: new Date().toISOString(),
        tickCount: 0,
      },
    })
    .onConflictDoNothing();

  console.log("Seed completed successfully.");
}

const isDirectRun =
  typeof process !== "undefined" &&
  typeof process.argv?.[1] === "string" &&
  process.argv[1].replace(/\\/g, "/").endsWith("src/db/seed.ts");

if (isDirectRun) {
  runSeed()
    .then(async () => {
      await pool.end();
    })
    .catch(async (err) => {
      console.error("Seed failed:", err);
      await pool.end();
      process.exit(1);
    });
}
