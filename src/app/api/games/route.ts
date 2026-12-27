import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getGames, getLeagues } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const leagueId = searchParams.get("league") ?? "all";
    const status = searchParams.get("status") ?? "all";
    const favoritesOnly = searchParams.get("favoritesOnly") === "true";

    const [games, leagues] = await Promise.all([
      getGames({
        leagueId,
        status,
        favoritesOnly,
        userId: user?.id ?? null,
      }),
      getLeagues(),
    ]);

    return NextResponse.json({
      games,
      leagues,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("GET games error:", err);
    return NextResponse.json({ error: "Failed to load games." }, { status: 500 });
  }
}
