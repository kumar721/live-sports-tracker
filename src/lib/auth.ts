import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { notificationPreferences, sessions, users } from "@/db/schema";
import type { UserDTO } from "./types";

export const SESSION_COOKIE_NAME = "pulsescore_session";
const SESSION_DAYS = 14;

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

async function shouldUseSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  try {
    const hdrs = await headers();
    const proto = hdrs.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    const origin = hdrs.get("origin") ?? hdrs.get("referer");
    if (origin) return origin.startsWith("https://");
  } catch {
    // ignore outside request context
  }
  return false;
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await db.insert(sessions).values({
    tokenHash,
    userId,
    expiresAt,
  });

  const cookieStore = await cookies();
  const secure = await shouldUseSecureCookie();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
  const secure = await shouldUseSecureCookie();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<UserDTO | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      favoriteLeague: users.favoriteLeague,
      timezone: users.timezone,
      createdAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
    .limit(1);

  if (rows.length === 0) return null;
  const row = rows[0];

  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    favoriteLeague: row.favoriteLeague ?? "nba",
    timezone: row.timezone ?? "UTC",
    createdAt: row.createdAt.toISOString(),
  };
}

export async function ensureNotificationPrefs(userId: string) {
  await db
    .insert(notificationPreferences)
    .values({
      userId,
      scoreAlerts: true,
      gameStartAlerts: true,
      finalScoreAlerts: true,
      leadChangeAlerts: true,
      newsAlerts: false,
    })
    .onConflictDoNothing();
}
