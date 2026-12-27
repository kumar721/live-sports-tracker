import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getGameById } from "@/lib/queries";
import { getStaticGameById, getStaticGameIds, IS_STATIC_MODE } from "@/lib/static-data";
import { GameDetailClient } from "@/components/GameDetailClient";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return IS_STATIC_MODE ? getStaticGameIds().map((id) => ({ id })) : [];
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (IS_STATIC_MODE) {
    const staticData = getStaticGameById(id);
    if (!staticData) notFound();
    return <GameDetailClient initialGame={staticData.game} initialPlays={staticData.plays} />;
  }

  const user = await getCurrentUser();
  const data = await getGameById(id, user?.id ?? null);

  if (!data) {
    notFound();
  }

  return <GameDetailClient initialGame={data.game} initialPlays={data.plays} />;
}
