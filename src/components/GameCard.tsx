"use client";

import Link from "next/link";
import { Star, Radio, ChevronRight } from "lucide-react";
import type { GameDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import {
  cn,
  formatGameDate,
  formatGameTime,
  formatPeriodLabel,
  formatRecord,
} from "@/lib/utils";

interface GameCardProps {
  game: GameDTO;
}

export function GameCard({ game }: GameCardProps) {
  const { favoriteTeamIds, toggleFavorite, scoreFlashes } = useApp();
  const isLive = game.status === "live";
  const isHalftime = game.status === "halftime";
  const isFinal = game.status === "final";
  const isScheduled = game.status === "scheduled";

  const awayFav = favoriteTeamIds.has(game.awayTeam.id);
  const homeFav = favoriteTeamIds.has(game.homeTeam.id);
  const flash = scoreFlashes[game.id];
  const awayLead = game.awayScore > game.homeScore;
  const homeLead = game.homeScore > game.awayScore;

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-[#202A38] bg-[#10151C] transition-all duration-200 hover:border-[#324156] hover:bg-[#131922]",
        (awayFav || homeFav) && "ring-1 ring-amber-400/20",
        flash && "animate-score-flash"
      )}
    >
      {/* Top Status Strip */}
      <div className="flex items-center justify-between border-b border-[#1A222E] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase"
            style={{ backgroundColor: `${game.leagueColor}33`, color: game.leagueColor }}
          >
            {game.leagueShortName}
          </span>
          {isLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose-400 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-live-pulse" />
              {formatPeriodLabel(game.period, game.leagueId, game.status)} · {game.clock}
            </span>
          )}
          {isHalftime && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              HALFTIME
            </span>
          )}
          {isFinal && (
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-300 uppercase">
              FINAL
            </span>
          )}
          {isScheduled && (
            <span className="text-[11px] font-medium text-slate-400">
              {formatGameDate(game.startTime)} · {formatGameTime(game.startTime)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {game.source === "espn" ? (
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400 uppercase">
              API
            </span>
          ) : (
            <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[9px] font-bold text-sky-400 uppercase">
              SIM
            </span>
          )}
        </div>
      </div>

      {/* Teams & Scores */}
      <Link href={`/games/${game.id}`} className="flex flex-col gap-3 px-4 py-4">
        {/* Away Team */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <TeamBadge
              abbreviation={game.awayTeam.abbreviation}
              primaryColor={game.awayTeam.primaryColor}
              secondaryColor={game.awayTeam.secondaryColor}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "truncate text-sm font-bold",
                    awayLead || isLive || isScheduled ? "text-white" : "text-slate-300"
                  )}
                >
                  {game.awayTeam.city} {game.awayTeam.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void toggleFavorite(game.awayTeam.id, game.awayTeam.name);
                  }}
                  className="rounded p-0.5 transition-transform hover:scale-110"
                  aria-label={`Favorite ${game.awayTeam.name}`}
                >
                  <Star
                    className={cn(
                      "h-3.5 w-3.5",
                      awayFav
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-600 hover:text-slate-300"
                    )}
                  />
                </button>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                {formatRecord(
                  game.awayTeam.wins,
                  game.awayTeam.losses,
                  game.awayTeam.ties,
                  game.leagueId
                )}{" "}
                · Away
              </p>
            </div>
          </div>
          <span
            className={cn(
              "font-mono text-2xl font-bold tabular-nums transition-colors",
              isScheduled
                ? "text-slate-600"
                : awayLead
                  ? "text-white"
                  : "text-slate-400",
              flash?.teamId === game.awayTeam.id && "text-emerald-400"
            )}
          >
            {isScheduled ? "—" : game.awayScore}
          </span>
        </div>

        {/* Home Team */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <TeamBadge
              abbreviation={game.homeTeam.abbreviation}
              primaryColor={game.homeTeam.primaryColor}
              secondaryColor={game.homeTeam.secondaryColor}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "truncate text-sm font-bold",
                    homeLead || isLive || isScheduled ? "text-white" : "text-slate-300"
                  )}
                >
                  {game.homeTeam.city} {game.homeTeam.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void toggleFavorite(game.homeTeam.id, game.homeTeam.name);
                  }}
                  className="rounded p-0.5 transition-transform hover:scale-110"
                  aria-label={`Favorite ${game.homeTeam.name}`}
                >
                  <Star
                    className={cn(
                      "h-3.5 w-3.5",
                      homeFav
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-600 hover:text-slate-300"
                    )}
                  />
                </button>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                {formatRecord(
                  game.homeTeam.wins,
                  game.homeTeam.losses,
                  game.homeTeam.ties,
                  game.leagueId
                )}{" "}
                · Home
              </p>
            </div>
          </div>
          <span
            className={cn(
              "font-mono text-2xl font-bold tabular-nums transition-colors",
              isScheduled
                ? "text-slate-600"
                : homeLead
                  ? "text-white"
                  : "text-slate-400",
              flash?.teamId === game.homeTeam.id && "text-emerald-400"
            )}
          >
            {isScheduled ? "—" : game.homeScore}
          </span>
        </div>

        {/* Win Probability Slim Bar (Live/Scheduled) */}
        {!isFinal && (
          <div className="mt-1 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-medium text-slate-500">
              <span>{game.awayTeam.abbreviation} {100 - game.homeWinProb}%</span>
              <span className="uppercase tracking-wider text-[9px]">Win Prob</span>
              <span>{game.homeWinProb}% {game.homeTeam.abbreviation}</span>
            </div>
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#1C2533]">
              <div
                className="h-full transition-all duration-700"
                style={{
                  width: `${100 - game.homeWinProb}%`,
                  backgroundColor: game.awayTeam.primaryColor,
                }}
              />
              <div
                className="h-full transition-all duration-700"
                style={{
                  width: `${game.homeWinProb}%`,
                  backgroundColor: game.homeTeam.primaryColor,
                }}
              />
            </div>
          </div>
        )}
      </Link>

      {/* Footer: Latest Play or Venue/Broadcast */}
      <Link
        href={`/games/${game.id}`}
        className="flex items-center justify-between gap-2 border-t border-[#1A222E] bg-[#0C1016] px-4 py-2.5 text-[11px] text-slate-400 transition-colors group-hover:text-slate-200"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isLive && game.latestPlay ? (
            <>
              <Radio className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate font-medium text-slate-300">
                {game.latestPlay.headline}
              </span>
            </>
          ) : (
            <span className="truncate">
              {game.venue} · {game.broadcast}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-emerald-400">
          Center
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
