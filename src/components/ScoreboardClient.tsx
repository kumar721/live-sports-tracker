"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Radio,
  Star,
  Zap,
} from "lucide-react";
import type { GameDTO, LeagueDTO } from "@/lib/types";
import { GameCard } from "./GameCard";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import { cn, formatPeriodLabel, formatRecord, SPORT_CATEGORIES } from "@/lib/utils";

interface ScoreboardClientProps {
  initialGames: GameDTO[];
  leagues: LeagueDTO[];
}

export function ScoreboardClient({ initialGames, leagues }: ScoreboardClientProps) {
  const {
    user,
    favoriteTeamIds,
    lastUpdate,
    scoreFlashes,
    toggleFavorite,
    triggerSync,
  } = useApp();

  const [games, setGames] = useState<GameDTO[]>(initialGames);
  const [activeSport, setActiveSport] = useState<string>("all");
  const [activeLeague, setActiveLeague] = useState<string>("all");
  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const leagueSportMap = useMemo(
    () => new Map(leagues.map((l) => [l.id, l.sport])),
    [leagues]
  );

  const liveBySport = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of games) {
      if (g.status !== "live" && g.status !== "halftime") continue;
      const sport = leagueSportMap.get(g.leagueId) ?? "other";
      counts.set(sport, (counts.get(sport) ?? 0) + 1);
    }
    return counts;
  }, [games, leagueSportMap]);

  const visibleLeagues = useMemo(
    () =>
      activeSport === "all"
        ? leagues
        : leagues.filter((l) => l.sport === activeSport),
    [leagues, activeSport]
  );

  // Merge real-time SSE game updates seamlessly
  useEffect(() => {
    if (!lastUpdate?.game) return;
    const u = lastUpdate.game;
    setGames((prev) =>
      prev.map((g) => {
        if (g.id !== u.id) return g;
        return {
          ...g,
          status: u.status as GameDTO["status"],
          homeScore: u.homeScore,
          awayScore: u.awayScore,
          period: u.period,
          clock: u.clock,
          homeWinProb: u.homeWinProb,
          lineScores: u.lineScores,
          updatedAt: u.updatedAt,
          latestPlay: lastUpdate.play ?? g.latestPlay,
        };
      })
    );
  }, [lastUpdate]);

  const liveCount = useMemo(
    () => games.filter((g) => g.status === "live" || g.status === "halftime").length,
    [games]
  );

  // Pick spotlight matchup: prefer a live game with a user's favorite team
  const spotlight = useMemo(() => {
    const liveGames = games.filter((g) => g.status === "live");
    const favLive = liveGames.find(
      (g) => favoriteTeamIds.has(g.homeTeam.id) || favoriteTeamIds.has(g.awayTeam.id)
    );
    return favLive ?? liveGames[0] ?? games[0] ?? null;
  }, [games, favoriteTeamIds]);

  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      if (activeSport !== "all" && leagueSportMap.get(g.leagueId) !== activeSport) {
        return false;
      }
      if (activeLeague !== "all" && g.leagueId !== activeLeague) return false;
      if (activeStatus === "live" && g.status !== "live" && g.status !== "halftime") {
        return false;
      }
      if (activeStatus !== "all" && activeStatus !== "live" && g.status !== activeStatus) {
        return false;
      }
      if (
        favoritesOnly &&
        !favoriteTeamIds.has(g.homeTeam.id) &&
        !favoriteTeamIds.has(g.awayTeam.id)
      ) {
        return false;
      }
      return true;
    });
  }, [games, activeSport, leagueSportMap, activeLeague, activeStatus, favoritesOnly, favoriteTeamIds]);

  const spotlightFlash = spotlight ? scoreFlashes[spotlight.id] : undefined;

  return (
    <div className="space-y-6">
      {/* Spotlight Hero */}
      {spotlight && (
        <section
          className={cn(
            "relative overflow-hidden rounded-3xl border border-[#222C3A] bg-[#10151C] p-5 sm:p-8",
            spotlightFlash && "animate-score-flash"
          )}
          style={{
            backgroundImage: `radial-gradient(circle at 12% 25%, ${spotlight.awayTeam.primaryColor}30, transparent 48%), radial-gradient(circle at 88% 25%, ${spotlight.homeTeam.primaryColor}30, transparent 48%)`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-[11px] font-bold tracking-wider text-rose-400 uppercase ring-1 ring-rose-500/30">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-live-pulse" />
                {spotlight.status === "live"
                  ? `Spotlight · ${formatPeriodLabel(spotlight.period, spotlight.leagueId, spotlight.status)} ${spotlight.clock}`
                  : spotlight.status.toUpperCase()}
              </span>
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase"
                style={{
                  backgroundColor: `${spotlight.leagueColor}22`,
                  color: spotlight.leagueColor,
                }}
              >
                {spotlight.leagueShortName}
              </span>
              {(favoriteTeamIds.has(spotlight.homeTeam.id) ||
                favoriteTeamIds.has(spotlight.awayTeam.id)) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  Following
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{spotlight.venue}</span>
              <span>·</span>
              <span className="font-semibold text-slate-300">{spotlight.broadcast}</span>
            </div>
          </div>

          {/* Matchup Row */}
          <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
            {/* Away */}
            <div className="flex items-center justify-between gap-4 md:justify-start">
              <div className="flex items-center gap-4">
                <TeamBadge
                  abbreviation={spotlight.awayTeam.abbreviation}
                  primaryColor={spotlight.awayTeam.primaryColor}
                  secondaryColor={spotlight.awayTeam.secondaryColor}
                  size="xl"
                />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    {spotlight.awayTeam.city}
                  </p>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                      {spotlight.awayTeam.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        void toggleFavorite(spotlight.awayTeam.id, spotlight.awayTeam.name)
                      }
                      aria-label={`Follow ${spotlight.awayTeam.name}`}
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          favoriteTeamIds.has(spotlight.awayTeam.id)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-600 hover:text-slate-300"
                        )}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    {formatRecord(
                      spotlight.awayTeam.wins,
                      spotlight.awayTeam.losses,
                      spotlight.awayTeam.ties,
                      spotlight.leagueId
                    )}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "font-mono text-4xl font-bold tabular-nums sm:text-5xl md:hidden",
                  spotlightFlash?.teamId === spotlight.awayTeam.id
                    ? "text-emerald-400"
                    : "text-white"
                )}
              >
                {spotlight.awayScore}
              </span>
            </div>

            {/* Center Scoreboard (Desktop) */}
            <div className="hidden flex-col items-center gap-2 md:flex">
              <div className="flex items-center gap-5 font-mono text-5xl font-bold tracking-tight tabular-nums lg:text-6xl">
                <span
                  className={cn(
                    "transition-colors",
                    spotlightFlash?.teamId === spotlight.awayTeam.id
                      ? "text-emerald-400"
                      : spotlight.awayScore >= spotlight.homeScore
                        ? "text-white"
                        : "text-slate-400"
                  )}
                >
                  {spotlight.awayScore}
                </span>
                <span className="text-2xl text-slate-600">—</span>
                <span
                  className={cn(
                    "transition-colors",
                    spotlightFlash?.teamId === spotlight.homeTeam.id
                      ? "text-emerald-400"
                      : spotlight.homeScore >= spotlight.awayScore
                        ? "text-white"
                        : "text-slate-400"
                  )}
                >
                  {spotlight.homeScore}
                </span>
              </div>
              <div className="flex w-48 items-center gap-2">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#1C2533]">
                  <div
                    className="h-full transition-all duration-700"
                    style={{
                      width: `${100 - spotlight.homeWinProb}%`,
                      backgroundColor: spotlight.awayTeam.primaryColor,
                    }}
                  />
                  <div
                    className="h-full transition-all duration-700"
                    style={{
                      width: `${spotlight.homeWinProb}%`,
                      backgroundColor: spotlight.homeTeam.primaryColor,
                    }}
                  />
                </div>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                Win Prob: {spotlight.awayTeam.abbreviation} {100 - spotlight.homeWinProb}% ·{" "}
                {spotlight.homeTeam.abbreviation} {spotlight.homeWinProb}%
              </p>
            </div>

            {/* Home */}
            <div className="flex items-center justify-between gap-4 md:flex-row-reverse md:justify-start">
              <div className="flex items-center gap-4 md:flex-row-reverse md:text-right">
                <TeamBadge
                  abbreviation={spotlight.homeTeam.abbreviation}
                  primaryColor={spotlight.homeTeam.primaryColor}
                  secondaryColor={spotlight.homeTeam.secondaryColor}
                  size="xl"
                />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    {spotlight.homeTeam.city}
                  </p>
                  <div className="flex items-center gap-2 md:justify-end">
                    <button
                      type="button"
                      className="hidden md:inline-flex"
                      onClick={() =>
                        void toggleFavorite(spotlight.homeTeam.id, spotlight.homeTeam.name)
                      }
                      aria-label={`Follow ${spotlight.homeTeam.name}`}
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          favoriteTeamIds.has(spotlight.homeTeam.id)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-600 hover:text-slate-300"
                        )}
                      />
                    </button>
                    <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                      {spotlight.homeTeam.name}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400">
                    {formatRecord(
                      spotlight.homeTeam.wins,
                      spotlight.homeTeam.losses,
                      spotlight.homeTeam.ties,
                      spotlight.leagueId
                    )}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "font-mono text-4xl font-bold tabular-nums sm:text-5xl md:hidden",
                  spotlightFlash?.teamId === spotlight.homeTeam.id
                    ? "text-emerald-400"
                    : "text-white"
                )}
              >
                {spotlight.homeScore}
              </span>
            </div>
          </div>

          {/* Latest Play & CTAs */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-2.5 text-sm text-slate-200">
              <Radio className="h-4 w-4 shrink-0 text-emerald-400 animate-live-pulse" />
              <p className="truncate">
                {spotlight.latestPlay ? (
                  <>
                    <span className="font-bold text-white">
                      {spotlight.latestPlay.headline}:
                    </span>{" "}
                    <span className="text-slate-300">
                      {spotlight.latestPlay.description}
                    </span>
                  </>
                ) : (
                  <span>Live updates streaming in real time via Server-Sent Events.</span>
                )}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => void triggerSync("tick")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/10"
              >
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                Live Play
              </button>
              <Link
                href={`/games/${spotlight.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Game Center
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Personalization Banner for Signed-Out Users */}
      {!user && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Follow your favorite teams for personalized game-day alerts
              </h3>
              <p className="text-xs text-slate-400">
                Save teams across NBA, NFL, EPL & MLB and get instant lead-change and score notifications.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Sign In / Try Demo
            </Link>
          </div>
        </div>
      )}

      {/* Sports Categories Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Sports Categories
          </h2>
          <span className="font-mono text-[11px] text-slate-500">
            {SPORT_CATEGORIES.length - 1} sports · {leagues.length} leagues
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SPORT_CATEGORIES.map((cat) => {
            const active = activeSport === cat.id;
            const liveCountForCat = cat.id === "all" ? liveCount : (liveBySport.get(cat.id) ?? 0);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveSport(cat.id);
                  setActiveLeague("all");
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-bold transition",
                  active
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300 shadow-sm shadow-emerald-500/10"
                    : "border-[#202A38] bg-[#10151C] text-slate-300 hover:border-[#324156] hover:bg-[#141B25] hover:text-white"
                )}
              >
                <span className="text-sm leading-none" aria-hidden="true">
                  {cat.emoji}
                </span>
                <span>{cat.label}</span>
                {liveCountForCat > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-live-pulse" />
                    {liveCountForCat}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* League & Status Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setActiveLeague("all")}
            className={cn(
              "shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition",
              activeLeague === "all"
                ? "bg-white text-slate-950"
                : "border border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
            )}
          >
            {activeSport === "all" ? "All Leagues" : "All in Category"}
          </button>
          {visibleLeagues.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLeague(l.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
                activeLeague === l.id
                  ? "bg-white text-slate-950"
                  : "border border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: l.logoColor }}
              />
              {l.shortName}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-[#202A38] bg-[#0D1218] p-1">
            {[
              { id: "all", label: "All" },
              { id: "live", label: `Live (${liveCount})` },
              { id: "scheduled", label: "Upcoming" },
              { id: "final", label: "Final" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStatus(s.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  activeStatus === s.id
                    ? "bg-[#1C2533] text-white"
                    : "text-slate-400 hover:text-slate-200"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition",
              favoritesOnly
                ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                : "border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
            )}
          >
            <Star
              className={cn("h-3.5 w-3.5", favoritesOnly && "fill-amber-400 text-amber-400")}
            />
            My Teams
          </button>
        </div>
      </div>

      {/* Games Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#222C3A] bg-[#10151C] p-12 text-center">
          <p className="text-base font-bold text-white">No matchups match these filters</p>
          <p className="mt-1 text-sm text-slate-400">
            {favoritesOnly && favoriteTeamIds.size === 0
              ? "Star a few teams or sign in to filter by your followed teams."
              : "Try switching leagues or selecting all game statuses."}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveSport("all");
              setActiveLeague("all");
              setActiveStatus("all");
              setFavoritesOnly(false);
            }}
            className="mt-4 rounded-xl bg-[#1C2533] px-4 py-2 text-xs font-bold text-white hover:bg-[#263245]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
