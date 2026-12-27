import { getCurrentUser } from "@/lib/auth";
import { getGames, getLeagues } from "@/lib/queries";
import { SchedulesClient } from "@/components/SchedulesClient";

export const dynamic = "force-dynamic";

export default async function SchedulesPage() {
  const user = await getCurrentUser();
  const [games, leagues] = await Promise.all([
    getGames({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <SchedulesClient initialGames={games} leagues={leagues} />;
}
