"use client";

import { useMemo, useState } from "react";
import { Star, Trophy } from "lucide-react";
import type { LeagueDTO, TeamDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import { cn, formatPct } from "@/lib/utils";

interface StandingsClientProps {
  initialTeams: TeamDTO[];
  leagues: LeagueDTO[];
}

export function StandingsClient({ initialTeams, leagues }: StandingsClientProps) {
  const { favoriteTeamIds, toggleFavorite } = useApp();
  const [activeLeague, setActiveLeague] = useState("nba");

  const currentLeague = leagues.find((l) => l.id === activeLeague);
  const isSoccer = activeLeague === "epl" || activeLeague === "ucl";
  const usesPoints = currentLeague?.standingsUnit === "pts";

  const conferences = useMemo(() => {
    const filtered = initialTeams.filter((t) => t.leagueId === activeLeague);
    const groups = new Map<string, TeamDTO[]>();
    for (const t of filtered) {
      const list = groups.get(t.conference) ?? [];
      list.push(t);
      groups.set(t.conference, list);
    }
    return Array.from(groups.entries()).map(([name, teams]) => [
      name,
      teams.sort((a, b) => a.rank - b.rank),
    ] as const);
  }, [initialTeams, activeLeague]);

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
          <Trophy className="h-3.5 w-3.5" />
          League Tables
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Standings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {currentLeague?.name} · Season {currentLeague?.season}
        </p>
      </div>

      {/* League Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {leagues.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setActiveLeague(l.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition",
              activeLeague === l.id
                ? "bg-white text-slate-950 shadow-sm"
                : "border border-[#202A38] bg-[#10151C] text-slate-400 hover:text-white"
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.logoColor }} />
            {l.shortName}
          </button>
        ))}
      </div>

      {/* Conference / Division Tables */}
      <div className="space-y-6">
        {conferences.map(([confName, teamList]) => (
          <section
            key={confName}
            className="overflow-hidden rounded-2xl border border-[#202A38] bg-[#10151C]"
          >
            <div className="flex items-center justify-between border-b border-[#1A222E] px-5 py-3.5">
              <h2 className="text-sm font-extrabold text-white">{confName}</h2>
              <span className="text-xs text-slate-500">
                {isSoccer ? "Top 4 qualify for UEFA Champions League" : "Click star to follow team"}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#0C1016] text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="w-12 px-4 py-3 text-center">#</th>
                    <th className="px-4 py-3">Team</th>
                    <th className="px-3 py-3 text-right">W</th>
                    {isSoccer && <th className="px-3 py-3 text-right">D</th>}
                    <th className="px-3 py-3 text-right">L</th>
                    <th className="px-3 py-3 text-right">{usesPoints ? "PTS" : "PCT"}</th>
                    <th className="px-3 py-3 text-right">{activeLeague === "ipl" ? "NRR" : isSoccer || activeLeague === "nhl" ? "GD" : "DIFF"}</th>
                    <th className="px-3 py-3 text-center">Home</th>
                    <th className="px-3 py-3 text-center">Away</th>
                    <th className="px-3 py-3 text-center">L10</th>
                    <th className="px-3 py-3 text-center">STRK</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A222E]">
                  {teamList.map((team) => {
                    const isFav = favoriteTeamIds.has(team.id);
                    const winStreak = team.streak.startsWith("W");
                    return (
                      <tr
                        key={team.id}
                        className={cn(
                          "transition hover:bg-[#141B25]",
                          isFav && "bg-amber-400/[0.04]"
                        )}
                      >
                        <td className="px-4 py-3 text-center font-mono font-bold text-slate-400">
                          {team.rank}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => void toggleFavorite(team.id, team.name)}
                              aria-label={`Follow ${team.name}`}
                            >
                              <Star
                                className={cn(
                                  "h-3.5 w-3.5",
                                  isFav
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-600 hover:text-slate-300"
                                )}
                              />
                            </button>
                            <TeamBadge
                              abbreviation={team.abbreviation}
                              primaryColor={team.primaryColor}
                              secondaryColor={team.secondaryColor}
                              size="sm"
                            />
                            <div>
                              <p className="font-bold text-white">
                                {team.city} {team.name}
                              </p>
                              <p className="text-[10px] text-slate-500">{team.division}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-semibold text-white tabular-nums">
                          {team.wins}
                        </td>
                        {isSoccer && (
                          <td className="px-3 py-3 text-right font-mono text-slate-300 tabular-nums">
                            {team.ties}
                          </td>
                        )}
                        <td className="px-3 py-3 text-right font-mono text-slate-300 tabular-nums">
                          {team.losses}
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-bold text-emerald-400 tabular-nums">
                          {usesPoints ? team.points : formatPct(team.pct)}
                        </td>
                        <td
                          className={cn(
                            "px-3 py-3 text-right font-mono font-semibold tabular-nums",
                            team.goalDiff >= 0 ? "text-emerald-400" : "text-rose-400"
                          )}
                        >
                          {team.goalDiff > 0 ? `+${team.goalDiff}` : team.goalDiff}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-slate-400 tabular-nums">
                          {team.homeRecord}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-slate-400 tabular-nums">
                          {team.awayRecord}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-slate-300 tabular-nums">
                          {team.last10}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold",
                              winStreak
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-rose-500/15 text-rose-400"
                            )}
                          >
                            {team.streak}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {team.playoffNote ? (
                            <span className="rounded-full bg-[#192330] px-2 py-0.5 text-[10px] font-bold text-slate-300">
                              {team.playoffNote}
                            </span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
