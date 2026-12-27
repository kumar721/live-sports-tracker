import { loadLocalEnv } from "./load-env";
loadLocalEnv();

import { pool } from "./index";

export const INIT_SQL = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS leagues (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  sport TEXT NOT NULL,
  season TEXT NOT NULL,
  logo_color TEXT NOT NULL,
  standings_unit TEXT NOT NULL DEFAULT 'pct',
  period_label TEXT NOT NULL DEFAULT 'Q',
  total_periods INTEGER NOT NULL DEFAULT 4
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  favorite_league TEXT DEFAULT 'nba',
  timezone TEXT DEFAULT 'UTC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  external_id TEXT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  abbreviation TEXT NOT NULL,
  conference TEXT NOT NULL,
  division TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  secondary_color TEXT NOT NULL,
  logo_url TEXT,
  venue TEXT NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  ties INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  pct REAL NOT NULL DEFAULT 0,
  home_record TEXT NOT NULL DEFAULT '0-0',
  away_record TEXT NOT NULL DEFAULT '0-0',
  last_10 TEXT NOT NULL DEFAULT '5-5',
  streak TEXT NOT NULL DEFAULT 'W1',
  goal_diff REAL NOT NULL DEFAULT 0,
  rank INTEGER NOT NULL DEFAULT 1,
  playoff_note TEXT
);
CREATE INDEX IF NOT EXISTS teams_league_id_idx ON teams(league_id);

CREATE TABLE IF NOT EXISTS favorite_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS favorite_teams_user_team_idx ON favorite_teams(user_id, team_id);

CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  score_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  game_start_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  final_score_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  lead_change_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  news_alerts BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  league_id TEXT NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  external_id TEXT,
  name TEXT NOT NULL,
  number TEXT NOT NULL,
  position TEXT NOT NULL,
  height TEXT NOT NULL,
  weight TEXT NOT NULL,
  age INTEGER NOT NULL,
  nationality TEXT NOT NULL,
  avatar_color TEXT NOT NULL,
  stats JSONB NOT NULL,
  game_log JSONB NOT NULL,
  is_leader BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS players_league_id_idx ON players(league_id);
CREATE INDEX IF NOT EXISTS players_team_id_idx ON players(team_id);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  external_id TEXT,
  home_team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  away_team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'scheduled',
  home_score INTEGER NOT NULL DEFAULT 0,
  away_score INTEGER NOT NULL DEFAULT 0,
  period INTEGER NOT NULL DEFAULT 0,
  clock TEXT NOT NULL DEFAULT '0:00',
  start_time TIMESTAMPTZ NOT NULL,
  venue TEXT NOT NULL,
  broadcast TEXT NOT NULL DEFAULT 'ESPN+',
  home_win_prob INTEGER NOT NULL DEFAULT 50,
  line_scores JSONB NOT NULL,
  team_stats JSONB NOT NULL,
  player_stats JSONB NOT NULL,
  source TEXT NOT NULL DEFAULT 'sim',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS games_league_status_idx ON games(league_id, status);
CREATE INDEX IF NOT EXISTS games_start_time_idx ON games(start_time);

CREATE TABLE IF NOT EXISTS play_by_play (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  sequence INTEGER NOT NULL,
  period INTEGER NOT NULL,
  clock TEXT NOT NULL,
  team_id TEXT,
  event_type TEXT NOT NULL,
  headline TEXT NOT NULL,
  description TEXT NOT NULL,
  home_score INTEGER NOT NULL,
  away_score INTEGER NOT NULL,
  is_scoring BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS pbp_game_seq_idx ON play_by_play(game_id, sequence);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
  game_id TEXT REFERENCES games(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS notifications_user_read_idx ON notifications(user_id, is_read);

CREATE TABLE IF NOT EXISTS sync_state (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

async function main() {
  const client = await pool.connect();
  try {
    await client.query(INIT_SQL);
    console.log("Database schema initialized successfully.");
  } finally {
    client.release();
    await pool.end();
  }
}

const isDirectRun =
  typeof process !== "undefined" &&
  typeof process.argv?.[1] === "string" &&
  process.argv[1].replace(/\\/g, "/").endsWith("src/db/init.ts");

if (isDirectRun) {
  main().catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });
}
