import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";
import { getStaticLeagues, getStaticTeams, IS_STATIC_MODE } from "@/lib/static-data";
import { StandingsClient } from "@/components/StandingsClient";

export const dynamic = "force-dynamic";

export default async function StandingsPage() {
  if (IS_STATIC_MODE) {
    return <StandingsClient initialTeams={getStaticTeams()} leagues={getStaticLeagues()} />;
  }
  const user = await getCurrentUser();
  const [teams, leagues] = await Promise.all([
    getTeams({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <StandingsClient initialTeams={teams} leagues={leagues} />;
}
