import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { notificationPreferences, notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getUserNotifications } from "@/lib/queries";

const patchSchema = z.object({
  markAllRead: z.boolean().optional(),
  notificationId: z.string().uuid().optional(),
  preferences: z
    .object({
      scoreAlerts: z.boolean().optional(),
      gameStartAlerts: z.boolean().optional(),
      finalScoreAlerts: z.boolean().optional(),
      leadChangeAlerts: z.boolean().optional(),
      newsAlerts: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const data = await getUserNotifications(user.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET notifications error:", err);
    return NextResponse.json({ error: "Failed to load notifications." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    if (parsed.data.markAllRead) {
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, user.id));
    } else if (parsed.data.notificationId) {
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(
          and(
            eq(notifications.id, parsed.data.notificationId),
            eq(notifications.userId, user.id)
          )
        );
    }

    if (parsed.data.preferences) {
      const p = parsed.data.preferences;
      await db
        .insert(notificationPreferences)
        .values({
          userId: user.id,
          scoreAlerts: p.scoreAlerts ?? true,
          gameStartAlerts: p.gameStartAlerts ?? true,
          finalScoreAlerts: p.finalScoreAlerts ?? true,
          leadChangeAlerts: p.leadChangeAlerts ?? true,
          newsAlerts: p.newsAlerts ?? false,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: notificationPreferences.userId,
          set: {
            ...(p.scoreAlerts !== undefined ? { scoreAlerts: p.scoreAlerts } : {}),
            ...(p.gameStartAlerts !== undefined ? { gameStartAlerts: p.gameStartAlerts } : {}),
            ...(p.finalScoreAlerts !== undefined ? { finalScoreAlerts: p.finalScoreAlerts } : {}),
            ...(p.leadChangeAlerts !== undefined ? { leadChangeAlerts: p.leadChangeAlerts } : {}),
            ...(p.newsAlerts !== undefined ? { newsAlerts: p.newsAlerts } : {}),
            updatedAt: new Date(),
          },
        });
    }

    const data = await getUserNotifications(user.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("PATCH notifications error:", err);
    return NextResponse.json({ error: "Failed to update notifications." }, { status: 500 });
  }
}
