import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getGameById } from "@/lib/queries";
import { GameDetailClient } from "@/components/GameDetailClient";

export const dynamic = "force-dynamic";

export default async function GamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const data = await getGameById(id, user?.id ?? null);

  if (!data) {
    notFound();
  }

  return <GameDetailClient initialGame={data.game} initialPlays={data.plays} />;
}
