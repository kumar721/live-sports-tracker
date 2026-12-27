import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";
import { getStaticLeagues, getStaticTeams, IS_STATIC_MODE } from "@/lib/static-data";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  if (IS_STATIC_MODE) {
    return <ProfileClient teams={getStaticTeams()} leagues={getStaticLeagues()} />;
  }
  const user = await getCurrentUser();
  const [teams, leagues] = await Promise.all([
    getTeams({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <ProfileClient teams={teams} leagues={leagues} />;
}
