import { getCurrentUser } from "@/lib/auth";
import { getGames, getLeagues } from "@/lib/queries";
import { getStaticGames, getStaticLeagues, IS_STATIC_MODE } from "@/lib/static-data";
import { SchedulesClient } from "@/components/SchedulesClient";

export const dynamic = "force-dynamic";

export default async function SchedulesPage() {
  if (IS_STATIC_MODE) {
    return <SchedulesClient initialGames={getStaticGames()} leagues={getStaticLeagues()} />;
  }
  const user = await getCurrentUser();
  const [games, leagues] = await Promise.all([
    getGames({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <SchedulesClient initialGames={games} leagues={leagues} />;
}
