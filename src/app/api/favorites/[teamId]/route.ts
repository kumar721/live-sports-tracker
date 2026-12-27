import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { favoriteTeams } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ teamId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { teamId } = await context.params;

    await db
      .delete(favoriteTeams)
      .where(and(eq(favoriteTeams.userId, user.id), eq(favoriteTeams.teamId, teamId)));

    return NextResponse.json({ ok: true, teamId, isFavorite: false });
  } catch (err) {
    console.error("DELETE favorite error:", err);
    return NextResponse.json({ error: "Failed to remove team." }, { status: 500 });
  }
}
