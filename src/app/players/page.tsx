import { getLeagues, getPlayers } from "@/lib/queries";
import { PlayersClient } from "@/components/PlayersClient";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const [players, leagues] = await Promise.all([getPlayers(), getLeagues()]);

  return <PlayersClient initialPlayers={players} leagues={leagues} />;
}
