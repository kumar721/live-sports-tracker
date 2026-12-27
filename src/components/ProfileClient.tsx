"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Check, Shield, Star, User } from "lucide-react";
import type { LeagueDTO, NotificationPrefsDTO, TeamDTO } from "@/lib/types";
import { TeamBadge } from "./TeamBadge";
import { useApp } from "./AppProvider";
import { IS_STATIC_MODE } from "@/lib/static-data";
import { cn, formatRecord, getInitials } from "@/lib/utils";

interface ProfileClientProps {
  teams: TeamDTO[];
  leagues: LeagueDTO[];
}

const PREF_ROWS: Array<{
  key: keyof NotificationPrefsDTO;
  title: string;
  desc: string;
}> = [
  { key: "scoreAlerts", title: "Live Score Alerts", desc: "Instant updates whenever a followed team scores." },
  { key: "leadChangeAlerts", title: "Lead Change Alerts", desc: "High-priority alerts when the lead flips in crunch time." },
  { key: "gameStartAlerts", title: "Tip-Off / Kickoff Alerts", desc: "Reminder notifications 15 minutes before game start." },
  { key: "finalScoreAlerts", title: "Final Score Recaps", desc: "Post-game final score summary for saved teams." },
  { key: "newsAlerts", title: "Breaking Team News", desc: "Lineup shifts, injury status, and league headlines." },
];

export function ProfileClient({ teams, leagues }: ProfileClientProps) {
  const {
    user,
    favoriteTeamIds,
    preferences,
    toggleFavorite,
    updatePreferences,
    refreshAuth,
    pushToast,
  } = useApp();

  const [leagueTab, setLeagueTab] = useState("all");
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [favoriteLeague, setFavoriteLeague] = useState(user?.favoriteLeague ?? "nba");
  const [savingProfile, setSavingProfile] = useState(false);

  const visibleTeams = useMemo(
    () => (leagueTab === "all" ? teams : teams.filter((t) => t.leagueId === leagueTab)),
    [teams, leagueTab]
  );

  const myTeams = useMemo(
    () => teams.filter((t) => favoriteTeamIds.has(t.id)),
    [teams, favoriteTeamIds]
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    if (IS_STATIC_MODE) {
      try {
        localStorage.setItem(
          "pulsescore_user",
          JSON.stringify({ ...user, displayName: displayName || user.displayName, favoriteLeague })
        );
      } catch {}
      await refreshAuth();
      pushToast({
        title: "Profile updated",
        body: "Saved locally in live demo mode.",
        type: "info",
      });
      setSavingProfile(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: displayName || user.displayName, favoriteLeague }),
      });
      if (!res.ok) throw new Error("Failed");
      await refreshAuth();
      pushToast({
        title: "Profile updated",
        body: "Saved your profile settings to PostgreSQL.",
        type: "info",
      });
    } catch {
      pushToast({
        title: "Save failed",
        body: "Could not update profile settings.",
        type: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#222C3A] bg-[#10151C] p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <Star className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">Save Your Favorite Teams</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Sign in or try the pre-seeded demo account to follow teams across NBA, NFL, EPL, and MLB, customize game-day alerts, and sync your profile with PostgreSQL.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Sign In / Try Demo
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-[#222C3A] bg-[#161D27] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1E2836]"
          >
            Create Free Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#222C3A] bg-[#10151C] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-xl font-extrabold text-slate-950">
            {getInitials(user.displayName)}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
              <Shield className="h-3.5 w-3.5" />
              Authenticated Profile
            </div>
            <h1 className="text-2xl font-extrabold text-white">{user.displayName}</h1>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#1E2735] bg-[#0B0F14] px-4 py-2.5 text-center">
            <p className="font-mono text-xl font-bold text-amber-400 tabular-nums">
              {myTeams.length}
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Saved Teams
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account & Notification Settings */}
        <div className="space-y-6 lg:col-span-4">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-[#202A38] bg-[#10151C] p-5"
          >
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Profile Settings</h2>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-400">Display Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={user.displayName}
                className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-400">Primary League</span>
              <select
                value={favoriteLeague}
                onChange={(e) => setFavoriteLeague(e.target.value)}
                className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
              >
                {leagues.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.shortName} — {l.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>

          {/* Notification Preferences */}
          <div className="space-y-4 rounded-2xl border border-[#202A38] bg-[#10151C] p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Game-Day Alert Preferences</h2>
            </div>

            <div className="space-y-3">
              {PREF_ROWS.map((row) => {
                const enabled = preferences[row.key];
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => void updatePreferences({ [row.key]: !enabled })}
                    className="flex w-full items-start justify-between gap-3 rounded-xl border border-[#1B2431] bg-[#0C1016] p-3 text-left transition hover:border-[#2C3B50]"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{row.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{row.desc}</p>
                    </div>
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors",
                        enabled ? "bg-emerald-500 justify-end" : "bg-slate-700 justify-start"
                      )}
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Team Picker Grid */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-extrabold text-white">Follow Teams</h2>
              <p className="text-xs text-slate-400">
                Select teams to pin them to your scoreboard and enable real-time game-day alerts.
              </p>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setLeagueTab("all")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold",
                  leagueTab === "all"
                    ? "bg-white text-slate-950"
                    : "border border-[#202A38] bg-[#10151C] text-slate-400"
                )}
              >
                All
              </button>
              {leagues.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLeagueTab(l.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-bold",
                    leagueTab === l.id
                      ? "bg-white text-slate-950"
                      : "border border-[#202A38] bg-[#10151C] text-slate-400"
                  )}
                >
                  {l.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleTeams.map((team) => {
              const isFav = favoriteTeamIds.has(team.id);
              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => void toggleFavorite(team.id, team.name)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition",
                    isFav
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-[#202A38] bg-[#10151C] hover:border-[#324156] hover:bg-[#141B25]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <TeamBadge
                      abbreviation={team.abbreviation}
                      primaryColor={team.primaryColor}
                      secondaryColor={team.secondaryColor}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {team.city} {team.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {team.leagueId.toUpperCase()} ·{" "}
                        {formatRecord(team.wins, team.losses, team.ties, team.leagueId)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition",
                      isFav
                        ? "border-emerald-400 bg-emerald-500 text-slate-950"
                        : "border-[#2A3648] text-slate-500"
                    )}
                  >
                    {isFav ? <Check className="h-4 w-4 stroke-[3]" /> : <Star className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
