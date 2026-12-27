import { NextResponse } from "next/server";
import { getLeagues, getPlayers } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const leagueId = searchParams.get("league") ?? "all";
    const teamId = searchParams.get("teamId") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const position = searchParams.get("position") ?? undefined;

    const [players, leagues] = await Promise.all([
      getPlayers({ leagueId, teamId, search, position }),
      getLeagues(),
    ]);

    return NextResponse.json({ players, leagues });
  } catch (err) {
    console.error("GET players error:", err);
    return NextResponse.json({ error: "Failed to load players." }, { status: 500 });
  }
}
