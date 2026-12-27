"use client";

import { useMemo, useState } from "react";
import { Award, Search, TrendingUp, Users, X } from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LeagueDTO, PlayerDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { cn, getInitials } from "@/lib/utils";

interface PlayersClientProps {
  initialPlayers: PlayerDTO[];
  leagues: LeagueDTO[];
}

function getHeadlineStats(p: PlayerDTO): Array<{ label: string; value: string }> {
  const s = p.stats;
  if (p.leagueId === "nba" || p.leagueId === "wnba") {
    return [
      { label: "PPG", value: String(s.ppg ?? "-") },
      { label: "RPG", value: String(s.rpg ?? "-") },
      { label: "APG", value: String(s.apg ?? "-") },
      { label: "FG%", value: `${s.fgPct ?? "-"}%` },
    ];
  }
  if (p.leagueId === "nfl") {
    return [
      { label: "YDS", value: String(s.passYds ?? "-") },
      { label: "TD", value: String(s.passTd ?? "-") },
      { label: "QBR", value: String(s.qbr ?? "-") },
      { label: "CMP%", value: `${s.compPct ?? "-"}%` },
    ];
  }
  if (p.leagueId === "epl" || p.leagueId === "ucl") {
    return [
      { label: "Goals", value: String(s.goals ?? "-") },
      { label: "Assists", value: String(s.assists ?? "-") },
      { label: "xG", value: String(s.xg ?? "-") },
      { label: "Rating", value: String(s.rating ?? "-") },
    ];
  }
  if (p.leagueId === "nhl") {
    return [
      { label: "Goals", value: String(s.goals ?? "-") },
      { label: "Assists", value: String(s.assists ?? "-") },
      { label: "PTS", value: String(s.pts ?? "-") },
      { label: "SOG", value: String(s.sog ?? "-") },
    ];
  }
  if (p.leagueId === "ipl") {
    return [
      { label: "Runs", value: String(s.runs ?? "-") },
      { label: "SR", value: String(s.sr ?? "-") },
      { label: "Wkts", value: String(s.wkts ?? "-") },
      { label: "ECO", value: String(s.eco ?? "-") },
    ];
  }
  if (p.leagueId === "f1") {
    return [
      { label: "PTS", value: String(s.pts ?? "-") },
      { label: "Wins", value: String(s.wins ?? "-") },
      { label: "Podiums", value: String(s.podiums ?? "-") },
      { label: "Poles", value: String(s.poles ?? "-") },
    ];
  }
  if (p.leagueId === "ufc") {
    return [
      { label: "Record", value: String(s.record ?? "-") },
      { label: "KO/Sub", value: String(s.koSub ?? "-") },
      { label: "TD Avg", value: String(s.tdAvg ?? "-") },
      { label: "Str %", value: String(s.sigStr ?? "-") },
    ];
  }
  if (p.leagueId === "atp") {
    return [
      { label: "Record", value: String(s.record ?? "-") },
      { label: "Titles", value: String(s.titles ?? "-") },
      { label: "Aces", value: String(s.aces ?? "-") },
      { label: "1st %", value: String(s.firstPct ?? "-") },
    ];
  }
  if (p.leagueId === "pga") {
    return [
      { label: "AVG", value: String(s.avg ?? "-") },
      { label: "Wins", value: String(s.wins ?? "-") },
      { label: "Top 10", value: String(s.top10 ?? "-") },
      { label: "GIR", value: String(s.gir ?? "-") },
    ];
  }
  if (p.leagueId === "pkl") {
    return [
      { label: "Raid Pts", value: String(s.raidPts ?? "-") },
      { label: "Tackle Pts", value: String(s.tacklePts ?? "-") },
      { label: "Super 10", value: String(s.super10 ?? "-") },
      { label: "AVG", value: String(s.avgPts ?? "-") },
    ];
  }
  if (p.leagueId === "vnl") {
    return [
      { label: "PTS", value: String(s.pts ?? "-") },
      { label: "Spikes", value: String(s.spikes ?? "-") },
      { label: "Blocks", value: String(s.blocks ?? "-") },
      { label: "Aces", value: String(s.aces ?? "-") },
    ];
  }
  if (p.leagueId === "bwf") {
    return [
      { label: "Record", value: String(s.record ?? "-") },
      { label: "Titles", value: String(s.titles ?? "-") },
      { label: "Smash", value: String(s.smash ?? "-") },
      { label: "Win %", value: String(s.winPct ?? "-") },
    ];
  }
  if (p.leagueId === "wtt") {
    return [
      { label: "Record", value: String(s.record ?? "-") },
      { label: "Titles", value: String(s.titles ?? "-") },
      { label: "Rank Pts", value: String(s.rankPts ?? "-") },
      { label: "Win %", value: String(s.winPct ?? "-") },
    ];
  }
  if (p.leagueId === "rugby") {
    return [
      { label: "Tries", value: String(s.tries ?? "-") },
      { label: "Tackles", value: String(s.tackles ?? "-") },
      { label: "Carries", value: String(s.carries ?? "-") },
      { label: "Wins", value: String(s.wins ?? "-") },
    ];
  }
  if (p.leagueId === "fih") {
    return [
      { label: "Goals", value: String(s.goals ?? "-") },
      { label: "PC Goals", value: String(s.pcGoals ?? "-") },
      { label: "Assists", value: String(s.assists ?? "-") },
      { label: "Caps", value: String(s.caps ?? "-") },
    ];
  }
  return [
    { label: "AVG", value: String(s.avg ?? "-") },
    { label: "HR", value: String(s.hr ?? "-") },
    { label: "RBI", value: String(s.rbi ?? "-") },
    { label: "OPS", value: String(s.ops ?? "-") },
  ];
}

export function PlayersClient({ initialPlayers, leagues }: PlayersClientProps) {
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<PlayerDTO | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialPlayers.filter((p) => {
      if (leagueFilter !== "all" && p.leagueId !== leagueFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.teamName} ${p.teamCity} ${p.teamAbbr} ${p.position}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialPlayers, leagueFilter, search]);

  const leaders = useMemo(
    () =>
      initialPlayers
        .filter((p) => p.isLeader && (leagueFilter === "all" || p.leagueId === leagueFilter))
        .slice(0, 4),
    [initialPlayers, leagueFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
            <Users className="h-3.5 w-3.5" />
            Player Analytics
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Player Stats & Leaders
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore season averages, league leaders, and interactive 8-game trend logs.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player, team, position..."
            className="w-full rounded-xl border border-[#222C3A] bg-[#10151C] py-2 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
      </div>

      {/* League Filter */}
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

      {/* Leaders Spotlight */}
      {leaders.length > 0 && !search && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
            <Award className="h-4 w-4" />
            League Stat Leaders
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {leaders.map((p) => {
              const hs = getHeadlineStats(p);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className="group relative overflow-hidden rounded-2xl border border-[#222C3A] bg-[#10151C] p-4 text-left transition hover:border-emerald-500/40"
                  style={{
                    backgroundImage: `radial-gradient(circle at 90% 10%, ${p.teamColor}30, transparent 55%)`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-inner"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {getInitials(p.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-white group-hover:text-emerald-300">
                        {p.name}
                      </p>
                      <p className="text-[11px] font-medium text-slate-400">
                        {p.teamAbbr} · #{p.number} · {p.position}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/5 pt-3">
                    {hs.slice(0, 2).map((item) => (
                      <div key={item.label}>
                        <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                          {item.label}
                        </p>
                        <p className="font-mono text-lg font-bold text-white tabular-nums">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Players Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => {
          const hs = getHeadlineStats(p);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p)}
              className="flex flex-col rounded-2xl border border-[#202A38] bg-[#10151C] p-4 text-left transition hover:border-[#334358] hover:bg-[#131922]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                    style={{ backgroundColor: p.avatarColor }}
                  >
                    {getInitials(p.name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{p.name}</h3>
                    <p className="text-[11px] text-slate-400">
                      {p.teamCity} {p.teamName} · #{p.number} {p.position}
                    </p>
                  </div>
                </div>
                <TeamBadge
                  abbreviation={p.teamAbbr}
                  primaryColor={p.teamColor}
                  secondaryColor={p.teamSecondaryColor}
                  size="sm"
                />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-[#0C1016] p-3">
                {hs.map((item) => (
                  <div key={item.label} className="text-center">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                      {item.label}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-white tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Player Detail Modal with Recharts Game Log */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setSelected(null)}
          />
          <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#222C3A] bg-[#0F141B] shadow-2xl">
            <div
              className="flex items-start justify-between gap-4 border-b border-white/10 p-6"
              style={{
                backgroundImage: `linear-gradient(135deg, ${selected.teamColor}45 0%, transparent 65%)`,
              }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-lg"
                  style={{ backgroundColor: selected.avatarColor }}
                >
                  {getInitials(selected.name)}
                </div>
                <div>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                    {selected.leagueId} · #{selected.number} · {selected.position}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-white">{selected.name}</h2>
                  <p className="text-xs text-slate-300">
                    {selected.teamCity} {selected.teamName} · {selected.height} · {selected.weight} · Age {selected.age} ({selected.nationality})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-4 gap-3">
                {getHeadlineStats(selected).map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#1E2735] bg-[#141B25] p-3 text-center"
                  >
                    <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#1E2735] bg-[#0B0F14] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    Last 8 Games ({selected.gameLog[0]?.label ?? "STAT"})
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase">
                    Trend Chart
                  </span>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={selected.gameLog}>
                      <XAxis
                        dataKey="date"
                        stroke="#64748B"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#64748B"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        width={32}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                        contentStyle={{
                          backgroundColor: "#10151C",
                          borderColor: "#222C3A",
                          borderRadius: 10,
                          fontSize: 12,
                          color: "#fff",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        fill={selected.teamColor || "#10B981"}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
