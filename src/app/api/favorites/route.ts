import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { favoriteTeams, teams } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getTeams } from "@/lib/queries";

const addFavoriteSchema = z.object({
  teamId: z.string().trim().min(1),
  alertsEnabled: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const allTeams = await getTeams({ userId: user.id });
    const favorites = allTeams.filter((t) => t.isFavorite);
    return NextResponse.json({ favorites });
  } catch (err) {
    console.error("GET favorites error:", err);
    return NextResponse.json({ error: "Failed to load favorites." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to save favorite teams." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = addFavoriteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid team ID." }, { status: 400 });
    }

    const [team] = await db
      .select({ id: teams.id, name: teams.name })
      .from(teams)
      .where(eq(teams.id, parsed.data.teamId))
      .limit(1);

    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    const existing = await db
      .select()
      .from(favoriteTeams)
      .where(
        and(eq(favoriteTeams.userId, user.id), eq(favoriteTeams.teamId, team.id))
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(favoriteTeams)
        .set({ alertsEnabled: parsed.data.alertsEnabled ?? existing[0].alertsEnabled })
        .where(eq(favoriteTeams.id, existing[0].id));
    } else {
      await db.insert(favoriteTeams).values({
        userId: user.id,
        teamId: team.id,
        alertsEnabled: parsed.data.alertsEnabled ?? true,
      });
    }

    return NextResponse.json({ ok: true, teamId: team.id, isFavorite: true });
  } catch (err) {
    console.error("POST favorites error:", err);
    return NextResponse.json({ error: "Failed to save team." }, { status: 500 });
  }
}
