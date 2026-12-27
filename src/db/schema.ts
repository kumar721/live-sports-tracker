import {
  pgTable,
  text,
  integer,
  real,
  boolean,
  timestamp,
  uuid,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export interface TeamStatRow {
  label: string;
  home: string;
  away: string;
  homeNum: number;
  awayNum: number;
  suffix?: string;
}

export interface PlayerBoxScore {
  playerId: string;
  name: string;
  number: string;
  position: string;
  minutes: string;
  primary: string;
  secondary: string;
  tertiary: string;
  extra: string;
  primaryLabel: string;
  secondaryLabel: string;
  tertiaryLabel: string;
  extraLabel: string;
  isStarter: boolean;
}

export interface GameLogEntry {
  date: string;
  opponent: string;
  value: number;
  secondary: number;
  label: string;
}

export const leagues = pgTable("leagues", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  sport: text("sport").notNull(),
  season: text("season").notNull(),
  logoColor: text("logo_color").notNull(),
  standingsUnit: text("standings_unit").notNull().default("pct"),
  periodLabel: text("period_label").notNull().default("Q"),
  totalPeriods: integer("total_periods").notNull().default(4),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash").notNull(),
  favoriteLeague: text("favorite_league").default("nba"),
  timezone: text("timezone").default("UTC"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

export const teams = pgTable(
  "teams",
  {
    id: text("id").primaryKey(),
    leagueId: text("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    externalId: text("external_id"),
    name: text("name").notNull(),
    city: text("city").notNull(),
    abbreviation: text("abbreviation").notNull(),
    conference: text("conference").notNull(),
    division: text("division").notNull(),
    primaryColor: text("primary_color").notNull(),
    secondaryColor: text("secondary_color").notNull(),
    logoUrl: text("logo_url"),
    venue: text("venue").notNull(),
    wins: integer("wins").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    ties: integer("ties").notNull().default(0),
    points: integer("points").notNull().default(0),
    pct: real("pct").notNull().default(0),
    homeRecord: text("home_record").notNull().default("0-0"),
    awayRecord: text("away_record").notNull().default("0-0"),
    last10: text("last_10").notNull().default("5-5"),
    streak: text("streak").notNull().default("W1"),
    goalDiff: real("goal_diff").notNull().default(0),
    rank: integer("rank").notNull().default(1),
    playoffNote: text("playoff_note"),
  },
  (table) => [index("teams_league_id_idx").on(table.leagueId)]
);

export const favoriteTeams = pgTable(
  "favorite_teams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    teamId: text("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    alertsEnabled: boolean("alerts_enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("favorite_teams_user_team_idx").on(table.userId, table.teamId),
  ]
);

export const notificationPreferences = pgTable("notification_preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  scoreAlerts: boolean("score_alerts").notNull().default(true),
  gameStartAlerts: boolean("game_start_alerts").notNull().default(true),
  finalScoreAlerts: boolean("final_score_alerts").notNull().default(true),
  leadChangeAlerts: boolean("lead_change_alerts").notNull().default(true),
  newsAlerts: boolean("news_alerts").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const players = pgTable(
  "players",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    leagueId: text("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    externalId: text("external_id"),
    name: text("name").notNull(),
    number: text("number").notNull(),
    position: text("position").notNull(),
    height: text("height").notNull(),
    weight: text("weight").notNull(),
    age: integer("age").notNull(),
    nationality: text("nationality").notNull(),
    avatarColor: text("avatar_color").notNull(),
    stats: jsonb("stats").$type<Record<string, number | string>>().notNull(),
    gameLog: jsonb("game_log").$type<GameLogEntry[]>().notNull(),
    isLeader: boolean("is_leader").notNull().default(false),
  },
  (table) => [
    index("players_league_id_idx").on(table.leagueId),
    index("players_team_id_idx").on(table.teamId),
  ]
);

export const games = pgTable(
  "games",
  {
    id: text("id").primaryKey(),
    leagueId: text("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    externalId: text("external_id"),
    homeTeamId: text("home_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    awayTeamId: text("away_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("scheduled"), // scheduled | live | halftime | final
    homeScore: integer("home_score").notNull().default(0),
    awayScore: integer("away_score").notNull().default(0),
    period: integer("period").notNull().default(0),
    clock: text("clock").notNull().default("0:00"),
    startTime: timestamp("start_time", { withTimezone: true }).notNull(),
    venue: text("venue").notNull(),
    broadcast: text("broadcast").notNull().default("ESPN+"),
    homeWinProb: integer("home_win_prob").notNull().default(50),
    lineScores: jsonb("line_scores")
      .$type<{ home: number[]; away: number[] }>()
      .notNull(),
    teamStats: jsonb("team_stats").$type<TeamStatRow[]>().notNull(),
    playerStats: jsonb("player_stats")
      .$type<{ home: PlayerBoxScore[]; away: PlayerBoxScore[] }>()
      .notNull(),
    source: text("source").notNull().default("sim"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("games_league_status_idx").on(table.leagueId, table.status),
    index("games_start_time_idx").on(table.startTime),
  ]
);

export const playByPlay = pgTable(
  "play_by_play",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    sequence: integer("sequence").notNull(),
    period: integer("period").notNull(),
    clock: text("clock").notNull(),
    teamId: text("team_id"),
    eventType: text("event_type").notNull(),
    headline: text("headline").notNull(),
    description: text("description").notNull(),
    homeScore: integer("home_score").notNull(),
    awayScore: integer("away_score").notNull(),
    isScoring: boolean("is_scoring").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("pbp_game_seq_idx").on(table.gameId, table.sequence)]
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    teamId: text("team_id").references(() => teams.id, { onDelete: "set null" }),
    gameId: text("game_id").references(() => games.id, { onDelete: "set null" }),
    type: text("type").notNull(), // score | game_start | final | lead_change | news
    title: text("title").notNull(),
    body: text("body").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("notifications_user_read_idx").on(table.userId, table.isRead)]
);

export const syncState = pgTable("sync_state", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
