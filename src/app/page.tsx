import { getCurrentUser } from "@/lib/auth";
import { getGames, getLeagues } from "@/lib/queries";
import { ScoreboardClient } from "@/components/ScoreboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const [games, leagues] = await Promise.all([
    getGames({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <ScoreboardClient initialGames={games} leagues={leagues} />;
}
