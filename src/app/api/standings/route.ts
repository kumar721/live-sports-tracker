import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const leagueId = searchParams.get("league") ?? "nba";

    const [teams, leagues] = await Promise.all([
      getTeams({ leagueId, userId: user?.id ?? null }),
      getLeagues(),
    ]);

    const conferences: Record<string, typeof teams> = {};
    for (const team of teams) {
      if (!conferences[team.conference]) conferences[team.conference] = [];
      conferences[team.conference].push(team);
    }

    return NextResponse.json({
      leagueId,
      leagues,
      conferences,
      teams,
    });
  } catch (err) {
    console.error("GET standings error:", err);
    return NextResponse.json({ error: "Failed to load standings." }, { status: 500 });
  }
}
