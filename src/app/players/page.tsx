import { getLeagues, getPlayers } from "@/lib/queries";
import { getStaticLeagues, getStaticPlayers, IS_STATIC_MODE } from "@/lib/static-data";
import { PlayersClient } from "@/components/PlayersClient";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  if (IS_STATIC_MODE) {
    return <PlayersClient initialPlayers={getStaticPlayers()} leagues={getStaticLeagues()} />;
  }
  const [players, leagues] = await Promise.all([getPlayers(), getLeagues()]);

  return <PlayersClient initialPlayers={players} leagues={leagues} />;
}
