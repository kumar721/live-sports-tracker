import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const leagueId = searchParams.get("league") ?? undefined;
    const [teams, leagues] = await Promise.all([
      getTeams({
        leagueId: leagueId && leagueId !== "all" ? leagueId : undefined,
        userId: user?.id ?? null,
      }),
      getLeagues(),
    ]);
    return NextResponse.json({ teams, leagues });
  } catch (err) {
    console.error("GET teams error:", err);
    return NextResponse.json({ error: "Failed to load teams." }, { status: 500 });
  }
}
