"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { getStaticGames, IS_STATIC_MODE } from "@/lib/static-data";
import type { GameDTO } from "@/lib/types";
import { cn, formatGameTime, formatPeriodLabel } from "@/lib/utils";

export function LiveTicker() {
  const { lastUpdate, scoreFlashes } = useApp();
  const [games, setGames] = useState<GameDTO[]>([]);

  useEffect(() => {
    if (IS_STATIC_MODE) {
      setGames(getStaticGames().slice(0, 24));
      return;
    }
    fetch("/api/games", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.games) setGames(data.games.slice(0, 24));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!lastUpdate?.game) return;
    const u = lastUpdate.game;
    setGames((prev) =>
      prev.map((g) =>
        g.id === u.id
          ? {
              ...g,
              homeScore: u.homeScore,
              awayScore: u.awayScore,
              period: u.period,
              clock: u.clock,
              status: u.status as GameDTO["status"],
              homeWinProb: u.homeWinProb,
            }
          : g
      )
    );
  }, [lastUpdate]);

  if (games.length === 0) return null;

  return (
    <div className="border-b border-[#1A222E] bg-[#070A0E]/95">
      <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto no-scrollbar px-3 py-1.5 sm:px-6">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-400 uppercase ring-1 ring-emerald-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-live-pulse" />
          Live Wire
        </span>
        {games.map((g) => {
          const isLive = g.status === "live" || g.status === "halftime";
          const isFlash = Boolean(scoreFlashes[g.id]);
          return (
            <Link
              key={g.id}
              href={`/games/${g.id}`}
              className={cn(
                "group flex shrink-0 items-center gap-2.5 rounded-lg border border-[#1B2431] bg-[#0E131A] px-2.5 py-1 transition-colors hover:border-[#2E3C52] hover:bg-[#141B25]",
                isFlash && "animate-score-flash border-emerald-500/40"
              )}
            >
              <div className="flex flex-col text-[10px] leading-tight">
                <span className="font-bold tracking-wide text-slate-400">
                  {g.leagueShortName}
                </span>
                <span
                  className={cn(
                    "font-mono text-[9px] font-semibold",
                    isLive ? "text-rose-400" : "text-slate-500"
                  )}
                >
                  {g.status === "scheduled"
                    ? formatGameTime(g.startTime)
                    : isLive
                      ? g.clock
                      : "FINAL"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between gap-2.5">
                  <span
                    className={cn(
                      "font-semibold",
                      g.awayScore > g.homeScore ? "text-white" : "text-slate-300"
                    )}
                  >
                    {g.awayTeam.abbreviation}
                  </span>
                  <span
                    className={cn(
                      "font-bold",
                      g.awayScore > g.homeScore ? "text-white" : "text-slate-400"
                    )}
                  >
                    {g.status === "scheduled" ? "-" : g.awayScore}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2.5">
                  <span
                    className={cn(
                      "font-semibold",
                      g.homeScore > g.awayScore ? "text-white" : "text-slate-300"
                    )}
                  >
                    {g.homeTeam.abbreviation}
                  </span>
                  <span
                    className={cn(
                      "font-bold",
                      g.homeScore > g.awayScore ? "text-white" : "text-slate-400"
                    )}
                  >
                    {g.status === "scheduled" ? "-" : g.homeScore}
                  </span>
                </div>
              </div>
              {isLive && (
                <span
                  className="hidden sm:inline text-[9px] font-bold text-slate-500 uppercase"
                  title={formatPeriodLabel(g.period, g.leagueId, g.status)}
                >
                  {g.status === "halftime" ? "HT" : "LIVE"}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
