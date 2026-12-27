import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";
import { StandingsClient } from "@/components/StandingsClient";

export const dynamic = "force-dynamic";

export default async function StandingsPage() {
  const user = await getCurrentUser();
  const [teams, leagues] = await Promise.all([
    getTeams({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <StandingsClient initialTeams={teams} leagues={leagues} />;
}
