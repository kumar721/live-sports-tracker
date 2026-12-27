import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/ensure-db";
import { favoriteTeams, notifications, teams, users } from "@/db/schema";
import { createSession, ensureNotificationPrefs, hashPassword } from "@/lib/auth";

const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  displayName: z.string().trim().min(2, "Display name must be at least 2 characters.").max(50),
  favoriteLeague: z
    .enum(["nba", "nfl", "epl", "mlb", "ucl", "nhl", "ipl", "f1", "ufc", "atp", "pga", "wnba", "pkl", "vnl", "bwf", "wtt", "rugby", "fih"])
    .optional(),
});

export async function POST(request: Request) {
  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const [created] = await db
      .insert(users)
      .values({
        email,
        displayName: parsed.data.displayName,
        passwordHash,
        favoriteLeague: parsed.data.favoriteLeague ?? "nba",
        timezone: "UTC",
      })
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        favoriteLeague: users.favoriteLeague,
        timezone: users.timezone,
        createdAt: users.createdAt,
      });

    await ensureNotificationPrefs(created.id);

    // Give new users a welcome notification
    await db.insert(notifications).values({
      userId: created.id,
      type: "news",
      title: "Welcome to PulseScore!",
      body: "Follow your favorite teams across NBA, NFL, EPL, and MLB to receive live game-day alerts.",
      isRead: false,
    });

    // Optionally check if a default starter favorite is requested
    const starterTeam = parsed.data.favoriteLeague === "nfl"
      ? "nfl-kc"
      : parsed.data.favoriteLeague === "epl"
        ? "epl-ars"
        : parsed.data.favoriteLeague === "mlb"
          ? "mlb-lad"
          : "nba-bos";
    const teamExists = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.id, starterTeam))
      .limit(1);
    if (teamExists.length > 0) {
      await db
        .insert(favoriteTeams)
        .values({ userId: created.id, teamId: starterTeam, alertsEnabled: true })
        .onConflictDoNothing();
    }

    await createSession(created.id);

    return NextResponse.json(
      {
        user: {
          ...created,
          favoriteLeague: created.favoriteLeague ?? "nba",
          timezone: created.timezone ?? "UTC",
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Failed to create account." }, { status: 500 });
  }
}
