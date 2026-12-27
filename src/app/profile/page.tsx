import { getCurrentUser } from "@/lib/auth";
import { getLeagues, getTeams } from "@/lib/queries";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const [teams, leagues] = await Promise.all([
    getTeams({ userId: user?.id ?? null }),
    getLeagues(),
  ]);

  return <ProfileClient teams={teams} leagues={leagues} />;
}
