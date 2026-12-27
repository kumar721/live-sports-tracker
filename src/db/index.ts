import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { loadLocalEnv } from "./load-env";

loadLocalEnv();

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://postgres@localhost:5433/live_sports_tracker";

const needsSsl =
  process.env.DATABASE_SSL === "true" ||
  (connectionString.includes("sslmode=require") &&
    !connectionString.includes("sslmode=disable"));

declare global {
  // eslint-disable-next-line no-var
  var __sportsTrackerPool: Pool | undefined;
}

export const pool =
  globalThis.__sportsTrackerPool ??
  new Pool({
    connectionString,
    ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    max: 12,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 8000,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__sportsTrackerPool = pool;
}

export const db = drizzle(pool, { schema });
export type Database = typeof db;
