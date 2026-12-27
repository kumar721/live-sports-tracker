import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/ensure-db";
import { games, leagues, syncState } from "@/db/schema";

export async function GET() {
  try {
    await ensureDatabaseReady();
    const [countRows, leagueRows, syncRows] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(games),
      db.select({ count: sql<number>`count(*)::int` }).from(leagues),
      db.select().from(syncState).where(eq(syncState.key, "sports_api")).limit(1),
    ]);

    return NextResponse.json({
      status: "ok",
      database: "connected",
      leagueCount: leagueRows[0]?.count ?? 0,
      gameCount: countRows[0]?.count ?? 0,
      sportsApi: syncRows[0]?.value ?? {
        provider: process.env.SPORTS_API_PROVIDER ?? "auto",
        activeSource: "sim",
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database error",
      },
      { status: 503 }
    );
  }
}
