import { sql } from "drizzle-orm";
import { db } from "./index";
import { leagues } from "./schema";
import { runSeed } from "./seed";

const EXPECTED_LEAGUE_COUNT = 18;

declare global {
  // eslint-disable-next-line no-var
  var __pulseDbReady: boolean | undefined;
  // eslint-disable-next-line no-var
  var __pulseDbInitPromise: Promise<void> | undefined;
}

/**
 * Ensures the PostgreSQL schema exists and all 18 leagues / seed data are populated.
 * Safe for concurrent cold-start requests and serverless deployments:
 * runs once per process and is completely idempotent across restarts.
 */
export async function ensureDatabaseReady(): Promise<void> {
  if (globalThis.__pulseDbReady) return;

  if (!globalThis.__pulseDbInitPromise) {
    globalThis.__pulseDbInitPromise = (async () => {
      try {
        // Fast check: if schema exists and all leagues are already present, skip seeding
        const rows = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(leagues);
        if ((rows[0]?.count ?? 0) >= EXPECTED_LEAGUE_COUNT) {
          globalThis.__pulseDbReady = true;
          return;
        }
      } catch {
        // Table likely does not exist yet on a fresh cloud database — initialize below
      }

      await runSeed();
      globalThis.__pulseDbReady = true;
    })().catch((err) => {
      // Allow future requests to retry if DB wasn't reachable yet during startup
      globalThis.__pulseDbInitPromise = undefined;
      throw err;
    });
  }

  await globalThis.__pulseDbInitPromise;
}
