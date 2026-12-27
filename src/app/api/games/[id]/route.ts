import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getGameById } from "@/lib/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await context.params;
    const data = await getGameById(id, user?.id ?? null);
    if (!data) {
      return NextResponse.json({ error: "Game not found." }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET game detail error:", err);
    return NextResponse.json({ error: "Failed to load game details." }, { status: 500 });
  }
}
