import { NextResponse } from "next/server";
import { syncFromEspnApi, tickLiveGames } from "@/lib/sports-api";

export async function POST(request: Request) {
  try {
    let mode = "sync";
    try {
      const body = await request.json();
      if (body?.mode === "tick") mode = "tick";
    } catch {
      // default to sync
    }

    if (mode === "tick") {
      const update = await tickLiveGames(true);
      return NextResponse.json({ ok: true, mode, update });
    }

    const result = await syncFromEspnApi();
    const update = result.activeSource === "sim" ? await tickLiveGames(true) : null;
    return NextResponse.json({ ok: true, mode, ...result, update });
  } catch (err) {
    console.error("POST sync error:", err);
    return NextResponse.json({ error: "Sync failed." }, { status: 500 });
  }
}
