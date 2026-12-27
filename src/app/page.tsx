import { getCurrentUser } from "@/lib/auth";
import { getGames, getLeagues } from "@/lib/queries";
import { getStaticGames, getStaticLeagues, IS_STATIC_MODE } from "@/lib/static-data";
import { ScoreboardClient } from "@/components/ScoreboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (IS_STATIC_MODE) {
    return <ScoreboardClient initialGames={getStaticGames()} leagues={getStaticLeagues()} />;
  }
  const user = await getCurrentUser();
  const [games, leagues] = await Promise.all([
    getGames({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <ScoreboardClient initialGames={games} leagues={leagues} />;
}
