"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Radio, Star, Tv, Zap } from "lucide-react";
import type { GameDTO, PlayEventDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import {
  cn,
  formatGameDate,
  formatGameTime,
  formatPeriodLabel,
  formatRecord,
  formatRelativeTime,
} from "@/lib/utils";

interface GameDetailClientProps {
  initialGame: GameDTO;
  initialPlays: PlayEventDTO[];
}

export function GameDetailClient({ initialGame, initialPlays }: GameDetailClientProps) {
  const { favoriteTeamIds, toggleFavorite, lastUpdate, scoreFlashes, triggerSync } = useApp();
  const [game, setGame] = useState<GameDTO>(initialGame);
  const [plays, setPlays] = useState<PlayEventDTO[]>(initialPlays);

  useEffect(() => {
    if (!lastUpdate?.game || lastUpdate.game.id !== game.id) return;
    const u = lastUpdate.game;
    setGame((prev) => ({
      ...prev,
      status: u.status as GameDTO["status"],
      homeScore: u.homeScore,
      awayScore: u.awayScore,
      period: u.period,
      clock: u.clock,
      homeWinProb: u.homeWinProb,
      lineScores: u.lineScores,
      updatedAt: u.updatedAt,
    }));
    if (lastUpdate.play) {
      setPlays((prev) => {
        if (prev.some((p) => p.id === lastUpdate.play?.id)) return prev;
        return [lastUpdate.play!, ...prev].slice(0, 40);
      });
    }
  }, [lastUpdate, game.id]);

  const isLive = game.status === "live";
  const isScheduled = game.status === "scheduled";
  const flash = scoreFlashes[game.id];
  const maxPeriods = Math.max(game.lineScores.home.length, game.lineScores.away.length, 0);

  return (
    <div className="space-y-6">
      {/* Back Nav */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#202A38] bg-[#10151C] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Scores
        </Link>
        {isLive && (
          <button
            type="button"
            onClick={() => void triggerSync("tick")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
          >
            <Zap className="h-3.5 w-3.5" />
            Trigger Live Play
          </button>
        )}
      </div>

      {/* Main Broadcast Scoreboard Header */}
      <section
        className={cn(
          "overflow-hidden rounded-3xl border border-[#222C3A] bg-[#10151C]",
          flash && "animate-score-flash"
        )}
        style={{
          backgroundImage: `radial-gradient(circle at 15% 30%, ${game.awayTeam.primaryColor}35, transparent 48%), radial-gradient(circle at 85% 30%, ${game.homeTeam.primaryColor}35, transparent 48%)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase"
              style={{
                backgroundColor: `${game.leagueColor}25`,
                color: game.leagueColor,
              }}
            >
              {game.leagueShortName}
            </span>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-400 uppercase">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-live-pulse" />
                {formatPeriodLabel(game.period, game.leagueId, game.status)} · {game.clock}
              </span>
            ) : (
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-slate-300 uppercase">
                {isScheduled
                  ? `${formatGameDate(game.startTime)} · ${formatGameTime(game.startTime)}`
                  : game.status.toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {game.venue}
            </span>
            <span className="inline-flex items-center gap-1">
              <Tv className="h-3.5 w-3.5 text-slate-400" />
              {game.broadcast}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 px-6 py-8 md:grid-cols-[1fr_auto_1fr]">
          {/* Away */}
          <div className="flex items-center gap-4">
            <TeamBadge
              abbreviation={game.awayTeam.abbreviation}
              primaryColor={game.awayTeam.primaryColor}
              secondaryColor={game.awayTeam.secondaryColor}
              size="xl"
            />
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                {game.awayTeam.city}
              </p>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-white">{game.awayTeam.name}</h1>
                <button
                  type="button"
                  onClick={() => void toggleFavorite(game.awayTeam.id, game.awayTeam.name)}
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      favoriteTeamIds.has(game.awayTeam.id)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-500 hover:text-white"
                    )}
                  />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {formatRecord(
                  game.awayTeam.wins,
                  game.awayTeam.losses,
                  game.awayTeam.ties,
                  game.leagueId
                )}{" "}
                · {game.awayTeam.awayRecord} Away
              </p>
            </div>
          </div>

          {/* Scores */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-6 font-mono text-5xl font-bold tabular-nums sm:text-6xl">
              <span
                className={cn(
                  flash?.teamId === game.awayTeam.id ? "text-emerald-400" : "text-white"
                )}
              >
                {isScheduled ? "—" : game.awayScore}
              </span>
              <span className="text-2xl text-slate-600">:</span>
              <span
                className={cn(
                  flash?.teamId === game.homeTeam.id ? "text-emerald-400" : "text-white"
                )}
              >
                {isScheduled ? "—" : game.homeScore}
              </span>
            </div>
            <div className="mt-3 w-56 space-y-1">
              <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                <span>{game.awayTeam.abbreviation} {100 - game.homeWinProb}%</span>
                <span>WIN PROB</span>
                <span>{game.homeWinProb}% {game.homeTeam.abbreviation}</span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#1C2533]">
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
          </div>

          {/* Home */}
          <div className="flex items-center justify-start gap-4 md:flex-row-reverse md:text-right">
            <TeamBadge
              abbreviation={game.homeTeam.abbreviation}
              primaryColor={game.homeTeam.primaryColor}
              secondaryColor={game.homeTeam.secondaryColor}
              size="xl"
            />
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                {game.homeTeam.city}
              </p>
              <div className="flex items-center gap-2 md:justify-end">
                <button
                  type="button"
                  onClick={() => void toggleFavorite(game.homeTeam.id, game.homeTeam.name)}
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      favoriteTeamIds.has(game.homeTeam.id)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-500 hover:text-white"
                    )}
                  />
                </button>
                <h1 className="text-2xl font-extrabold text-white">{game.homeTeam.name}</h1>
              </div>
              <p className="text-xs text-slate-400">
                {formatRecord(
                  game.homeTeam.wins,
                  game.homeTeam.losses,
                  game.homeTeam.ties,
                  game.leagueId
                )}{" "}
                · {game.homeTeam.homeRecord} Home
              </p>
            </div>
          </div>
        </div>

        {/* Line Score Table */}
        {maxPeriods > 0 && (
          <div className="overflow-x-auto border-t border-white/10 bg-black/25 px-6 py-3">
            <table className="w-full min-w-[360px] text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="text-slate-500">
                  <th className="py-1 font-sans text-[11px] font-bold uppercase">Team</th>
                  {Array.from({ length: maxPeriods }).map((_, i) => (
                    <th key={i} className="px-3 py-1 text-center font-semibold">
                      {game.leagueId === "epl" || game.leagueId === "ucl" || game.leagueId === "pkl" || game.leagueId === "rugby"
                        ? `H${i + 1}`
                        : game.leagueId === "mlb"
                          ? `${i + 1}`
                          : game.leagueId === "nhl"
                            ? `P${i + 1}`
                            : game.leagueId === "ipl"
                              ? `INN ${i + 1}`
                              : game.leagueId === "atp" || game.leagueId === "vnl"
                                ? `S${i + 1}`
                                : game.leagueId === "bwf" || game.leagueId === "wtt"
                                  ? `G${i + 1}`
                                  : game.leagueId === "ufc" || game.leagueId === "pga"
                                    ? `R${i + 1}`
                                    : game.leagueId === "f1"
                                      ? `ST ${i + 1}`
                                      : `Q${i + 1}`}
                    </th>
                  ))}
                  <th className="px-3 py-1 text-right font-bold text-slate-300">T</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr>
                  <td className="py-1.5 font-sans font-bold text-white">
                    {game.awayTeam.abbreviation}
                  </td>
                  {Array.from({ length: maxPeriods }).map((_, i) => (
                    <td key={i} className="px-3 py-1.5 text-center text-slate-300">
                      {game.lineScores.away[i] ?? 0}
                    </td>
                  ))}
                  <td className="px-3 py-1.5 text-right font-bold text-white">
                    {game.awayScore}
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 font-sans font-bold text-white">
                    {game.homeTeam.abbreviation}
                  </td>
                  {Array.from({ length: maxPeriods }).map((_, i) => (
                    <td key={i} className="px-3 py-1.5 text-center text-slate-300">
                      {game.lineScores.home[i] ?? 0}
                    </td>
                  ))}
                  <td className="px-3 py-1.5 text-right font-bold text-white">
                    {game.homeScore}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Play-by-Play */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#202A38] bg-[#10151C]">
            <div className="flex items-center justify-between border-b border-[#1A222E] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Radio
                  className={cn(
                    "h-4 w-4",
                    isLive ? "text-emerald-400 animate-live-pulse" : "text-slate-500"
                  )}
                />
                <h2 className="text-sm font-bold text-white">Live Play-by-Play</h2>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                {plays.length} events
              </span>
            </div>

            <div className="max-h-[560px] divide-y divide-[#1A222E] overflow-y-auto">
              {plays.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  Play-by-play updates will appear here once the game begins.
                </div>
              ) : (
                plays.map((play) => {
                  const isHome = play.teamId === game.homeTeam.id;
                  const team = isHome ? game.homeTeam : play.teamId === game.awayTeam.id ? game.awayTeam : null;
                  return (
                    <div
                      key={play.id}
                      className={cn(
                        "animate-play-fade px-5 py-3.5 transition-colors",
                        play.isScoring && "bg-emerald-500/[0.03]"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-400">
                            {game.leagueId === "epl" || game.leagueId === "ucl" || game.leagueId === "ipl" || game.leagueId === "f1" || game.leagueId === "atp" || game.leagueId === "pga" || game.leagueId === "vnl" || game.leagueId === "bwf" || game.leagueId === "wtt" || game.leagueId === "rugby"
                              ? play.clock
                              : `P${play.period} ${play.clock}`}
                          </span>
                          {team && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                              style={{ backgroundColor: team.primaryColor }}
                            >
                              {team.abbreviation}
                            </span>
                          )}
                          <span className="text-xs font-bold text-white">{play.headline}</span>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-emerald-400">
                          {play.awayScore}–{play.homeScore}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {play.description}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-600">
                        {formatRelativeTime(play.createdAt)}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Team Stats & Box Score */}
        <div className="space-y-6 lg:col-span-7">
          {/* Team Stats Comparison */}
          <div className="rounded-2xl border border-[#202A38] bg-[#10151C] p-5">
            <h2 className="mb-4 text-sm font-bold text-white">Team Statistics</h2>
            {game.teamStats.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                Team stats populate after kickoff / tip-off.
              </p>
            ) : (
              <div className="space-y-4">
                {game.teamStats.map((row) => {
                  const total = Math.max(1, row.homeNum + row.awayNum);
                  const awayPct = Math.round((row.awayNum / total) * 100);
                  const homePct = 100 - awayPct;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold tabular-nums text-white">
                          {row.away}
                        </span>
                        <span className="font-semibold text-slate-400">{row.label}</span>
                        <span className="font-mono font-bold tabular-nums text-white">
                          {row.home}
                        </span>
                      </div>
                      <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full bg-[#19222E]">
                        <div
                          className="h-full rounded-l-full transition-all duration-500"
                          style={{
                            width: `${awayPct}%`,
                            backgroundColor: game.awayTeam.primaryColor,
                          }}
                        />
                        <div
                          className="h-full rounded-r-full transition-all duration-500"
                          style={{
                            width: `${homePct}%`,
                            backgroundColor: game.homeTeam.primaryColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Box Score Tables */}
          {(game.playerStats.away.length > 0 || game.playerStats.home.length > 0) && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {[
                { label: `${game.awayTeam.city} ${game.awayTeam.name}`, team: game.awayTeam, rows: game.playerStats.away },
                { label: `${game.homeTeam.city} ${game.homeTeam.name}`, team: game.homeTeam, rows: game.playerStats.home },
              ].map((side) => (
                <div
                  key={side.team.id}
                  className="overflow-hidden rounded-2xl border border-[#202A38] bg-[#10151C]"
                >
                  <div className="flex items-center gap-2.5 border-b border-[#1A222E] px-4 py-3">
                    <TeamBadge
                      abbreviation={side.team.abbreviation}
                      primaryColor={side.team.primaryColor}
                      size="xs"
                    />
                    <h3 className="text-xs font-bold text-white">{side.label}</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0C1016] text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                        <tr>
                          <th className="px-4 py-2">Player</th>
                          <th className="px-2 py-2 text-right">{side.rows[0]?.primaryLabel ?? "PTS"}</th>
                          <th className="px-2 py-2 text-right">{side.rows[0]?.secondaryLabel ?? "REB"}</th>
                          <th className="px-2 py-2 text-right">{side.rows[0]?.tertiaryLabel ?? "AST"}</th>
                          <th className="px-4 py-2 text-right">{side.rows[0]?.extraLabel ?? "FG"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1A222E] font-mono tabular-nums">
                        {side.rows.map((p) => (
                          <tr key={p.playerId} className="hover:bg-[#141B25]">
                            <td className="px-4 py-2.5 font-sans">
                              <div className="font-semibold text-white">{p.name}</div>
                              <div className="text-[10px] text-slate-500">
                                #{p.number} · {p.position} · {p.minutes}
                              </div>
                            </td>
                            <td className="px-2 py-2.5 text-right font-bold text-white">{p.primary}</td>
                            <td className="px-2 py-2.5 text-right text-slate-300">{p.secondary}</td>
                            <td className="px-2 py-2.5 text-right text-slate-300">{p.tertiary}</td>
                            <td className="px-4 py-2.5 text-right text-slate-400">{p.extra}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
