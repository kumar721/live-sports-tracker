import { ensureDatabaseReady } from "@/db/ensure-db";
import { getSportsEventBus, tickLiveGames } from "@/lib/sports-api";
import type { StreamUpdatePayload } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  const bus = getSportsEventBus();
  const tickMs = Math.max(2500, Number(process.env.LIVE_TICK_MS ?? 3500));

  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;

      const send = (payload: StreamUpdatePayload) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          cleanup();
        }
      };

      const onUpdate = (payload: StreamUpdatePayload) => {
        send(payload);
      };

      bus.on("update", onUpdate);

      // Initial connection event
      send({
        type: "connected",
        timestamp: new Date().toISOString(),
        source: process.env.SPORTS_API_PROVIDER ?? "auto",
      });

      // Drive real-time simulation ticks safely inside the single server event loop
      const tickInterval = setInterval(async () => {
        try {
          await ensureDatabaseReady();
          await tickLiveGames(false);
        } catch (err) {
          console.error("Live tick error:", err);
        }
      }, tickMs);

      const heartbeat = setInterval(() => {
        send({
          type: "heartbeat",
          timestamp: new Date().toISOString(),
        });
      }, 15000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(tickInterval);
        clearInterval(heartbeat);
        bus.off("update", onUpdate);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
