"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, MapPin, Star, Tv } from "lucide-react";
import type { GameDTO, LeagueDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import {
  cn,
  formatGameDate,
  formatGameTime,
  formatPeriodLabel,
  formatRecord,
} from "@/lib/utils";

interface SchedulesClientProps {
  initialGames: GameDTO[];
  leagues: LeagueDTO[];
}

export function SchedulesClient({ initialGames, leagues }: SchedulesClientProps) {
  const { favoriteTeamIds, toggleFavorite, pushToast } = useApp();
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [view, setView] = useState<"all" | "upcoming" | "final">("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const filtered = useMemo(() => {
    return initialGames
      .filter((g) => {
        if (leagueFilter !== "all" && g.leagueId !== leagueFilter) return false;
        if (view === "upcoming" && g.status === "final") return false;
        if (view === "final" && g.status !== "final") return false;
        if (
          favoritesOnly &&
          !favoriteTeamIds.has(g.homeTeam.id) &&
          !favoriteTeamIds.has(g.awayTeam.id)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [initialGames, leagueFilter, view, favoritesOnly, favoriteTeamIds]);

  const grouped = useMemo(() => {
    const map = new Map<string, GameDTO[]>();
    for (const g of filtered) {
      const label = formatGameDate(g.startTime);
      const list = map.get(label) ?? [];
      list.push(g);
      map.set(label, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
            <Calendar className="h-3.5 w-3.5" />
            Matchup Slate
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Schedules & Results
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse upcoming fixtures, active slates, and recent final scores across all leagues.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFavoritesOnly((v) => !v)}
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition",
            favoritesOnly
              ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
              : "border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
          )}
        >
          <Star className={cn("h-3.5 w-3.5", favoritesOnly && "fill-amber-400 text-amber-400")} />
          Followed Teams Only
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setLeagueFilter("all")}
            className={cn(
              "shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition",
              leagueFilter === "all"
                ? "bg-white text-slate-950"
                : "border border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
            )}
          >
            All Leagues
          </button>
          {leagues.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLeagueFilter(l.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
                leagueFilter === l.id
                  ? "bg-white text-slate-950"
                  : "border border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.logoColor }} />
              {l.shortName}
            </button>
          ))}
        </div>

        <div className="flex w-fit items-center rounded-xl border border-[#202A38] bg-[#0D1218] p-1">
          {[
            { id: "all", label: "All Dates" },
            { id: "upcoming", label: "Live & Upcoming" },
            { id: "final", label: "Results" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id as "all" | "upcoming" | "final")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                view === tab.id ? "bg-[#1C2533] text-white" : "text-slate-400 hover:text-white"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Matchups */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#222C3A] bg-[#10151C] p-12 text-center text-sm text-slate-400">
          No scheduled matchups found for the selected filter.
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([dateLabel, dayGames]) => (
            <section key={dateLabel} className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-200 uppercase">
                <span>{dateLabel}</span>
                <span className="rounded-full bg-[#19222E] px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-400">
                  {dayGames.length}
                </span>
              </h2>
              <div className="overflow-hidden rounded-2xl border border-[#202A38] bg-[#10151C] divide-y divide-[#1A222E]">
                {dayGames.map((g) => {
                  const isLive = g.status === "live" || g.status === "halftime";
                  const awayFav = favoriteTeamIds.has(g.awayTeam.id);
                  const homeFav = favoriteTeamIds.has(g.homeTeam.id);
                  return (
                    <div
                      key={g.id}
                      className="flex flex-col gap-4 px-5 py-4 transition hover:bg-[#131922] lg:flex-row lg:items-center lg:justify-between"
                    >
                      {/* Time / Status */}
                      <div className="flex items-center gap-3 lg:w-44 lg:shrink-0">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase"
                          style={{ backgroundColor: `${g.leagueColor}22`, color: g.leagueColor }}
                        >
                          {g.leagueShortName}
                        </span>
                        {isLive ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-rose-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-live-pulse" />
                            {formatPeriodLabel(g.period, g.leagueId, g.status)} {g.clock}
                          </span>
                        ) : g.status === "final" ? (
                          <span className="font-mono text-xs font-bold text-slate-400">FINAL</span>
                        ) : (
                          <span className="font-mono text-xs font-semibold text-slate-200">
                            {formatGameTime(g.startTime)}
                          </span>
                        )}
                      </div>

                      {/* Matchup */}
                      <Link
                        href={`/games/${g.id}`}
                        className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5"
                      >
                        <div className="flex flex-1 items-center justify-between gap-3 sm:justify-end">
                          <div className="flex items-center gap-2.5 sm:flex-row-reverse sm:text-right">
                            <TeamBadge
                              abbreviation={g.awayTeam.abbreviation}
                              primaryColor={g.awayTeam.primaryColor}
                              size="sm"
                            />
                            <div>
                              <p className="text-sm font-bold text-white">{g.awayTeam.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {formatRecord(g.awayTeam.wins, g.awayTeam.losses, g.awayTeam.ties, g.leagueId)}
                              </p>
                            </div>
                          </div>
                          {g.status !== "scheduled" && (
                            <span className="font-mono text-lg font-bold tabular-nums text-white">
                              {g.awayScore}
                            </span>
                          )}
                        </div>

                        <span className="hidden text-xs font-bold text-slate-600 sm:inline">@</span>

                        <div className="flex flex-1 items-center justify-between gap-3">
                          {g.status !== "scheduled" && (
                            <span className="order-2 font-mono text-lg font-bold tabular-nums text-white sm:order-1">
                              {g.homeScore}
                            </span>
                          )}
                          <div className="order-1 flex items-center gap-2.5 sm:order-2">
                            <TeamBadge
                              abbreviation={g.homeTeam.abbreviation}
                              primaryColor={g.homeTeam.primaryColor}
                              size="sm"
                            />
                            <div>
                              <p className="text-sm font-bold text-white">{g.homeTeam.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {formatRecord(g.homeTeam.wins, g.homeTeam.losses, g.homeTeam.ties, g.leagueId)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>

                      {/* Meta & Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 lg:w-72 lg:justify-end">
                        <div className="flex items-center gap-3 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 truncate max-w-[130px]">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {g.venue}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Tv className="h-3 w-3 shrink-0" />
                            {g.broadcast}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!awayFav && !homeFav) {
                              void toggleFavorite(g.homeTeam.id, g.homeTeam.name);
                            } else {
                              pushToast({
                                title: "Game-day alert active",
                                body: `You're already following ${awayFav ? g.awayTeam.name : g.homeTeam.name}.`,
                                type: "info",
                              });
                            }
                          }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition",
                            awayFav || homeFav
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                              : "border-[#222C3A] text-slate-400 hover:text-white"
                          )}
                        >
                          <Bell className="h-3 w-3" />
                          {awayFav || homeFav ? "Alerts On" : "Follow"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
