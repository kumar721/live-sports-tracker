import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteTeamIds, getUserNotifications } from "@/lib/queries";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null, favoriteTeamIds: [], unreadCount: 0 });
    }
    const [favMap, notifData] = await Promise.all([
      getFavoriteTeamIds(user.id),
      getUserNotifications(user.id),
    ]);

    return NextResponse.json({
      user,
      favoriteTeamIds: Array.from(favMap.keys()),
      unreadCount: notifData.unreadCount,
      preferences: notifData.preferences,
    });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null, favoriteTeamIds: [], unreadCount: 0 });
  }
}
