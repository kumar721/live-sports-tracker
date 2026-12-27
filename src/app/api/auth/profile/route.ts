import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(50).optional(),
  favoriteLeague: z
    .enum(["nba", "nfl", "epl", "mlb", "ucl", "nhl", "ipl", "f1", "ufc", "atp", "pga", "wnba", "pkl", "vnl", "bwf", "wtt", "rugby", "fih"])
    .optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile update." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(users)
      .set({
        ...(parsed.data.displayName ? { displayName: parsed.data.displayName } : {}),
        ...(parsed.data.favoriteLeague ? { favoriteLeague: parsed.data.favoriteLeague } : {}),
        ...(parsed.data.timezone ? { timezone: parsed.data.timezone } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        favoriteLeague: users.favoriteLeague,
        timezone: users.timezone,
        createdAt: users.createdAt,
      });

    return NextResponse.json({
      user: {
        ...updated,
        favoriteLeague: updated.favoriteLeague ?? "nba",
        timezone: updated.timezone ?? "UTC",
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("Profile patch error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
