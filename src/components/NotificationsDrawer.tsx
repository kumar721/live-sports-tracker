"use client";

import Link from "next/link";
import { Bell, CheckCheck, Settings, X, Zap } from "lucide-react";
import { useApp } from "./AppProvider";
import { cn, formatRelativeTime } from "@/lib/utils";

export function NotificationsDrawer() {
  const {
    user,
    notifications,
    unreadCount,
    notificationsOpen,
    setNotificationsOpen,
    markNotificationRead,
  } = useApp();

  if (!notificationsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setNotificationsOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#222C3A] bg-[#0D1218] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E2735] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Game-Day Alerts</h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold text-rose-400">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {user && unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markNotificationRead()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#222C3A] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-[#161D27] hover:text-white"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Read all
              </button>
            )}
            <button
              type="button"
              onClick={() => setNotificationsOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#161D27] hover:text-white"
              aria-label="Close alerts"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!user ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#222C3A] bg-[#10151C] p-8 text-center">
              <Zap className="mb-3 h-8 w-8 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Sign in for live alerts</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Follow your favorite teams to get instant score updates, lead changes, and final score recaps.
              </p>
              <Link
                href="/login"
                onClick={() => setNotificationsOpen(false)}
                className="mt-4 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Sign in or try demo
              </Link>
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-2xl border border-[#1E2735] bg-[#10151C] p-8 text-center">
              <p className="text-sm font-semibold text-slate-300">No game-day updates yet</p>
              <p className="mt-1 text-xs text-slate-500">
                As your followed teams score live, alerts will appear here in real time.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (!n.isRead) void markNotificationRead(n.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3.5 transition",
                    n.isRead
                      ? "border-[#1B2431] bg-[#10151C]/60 hover:bg-[#131922]"
                      : "border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {n.teamAbbr && (
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                          style={{ backgroundColor: n.teamColor ?? "#334155" }}
                        >
                          {n.teamAbbr}
                        </span>
                      )}
                      <span className="text-xs font-bold text-white">{n.title}</span>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-500">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{n.body}</p>
                  {n.gameId && (
                    <Link
                      href={`/games/${n.gameId}`}
                      onClick={() => setNotificationsOpen(false)}
                      className="mt-2 inline-block text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      Open Game Center →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#1E2735] p-4">
          <Link
            href="/profile"
            onClick={() => setNotificationsOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#222C3A] bg-[#131922] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-[#1A222E]"
          >
            <Settings className="h-4 w-4 text-emerald-400" />
            Manage Teams & Alert Preferences
          </Link>
        </div>
      </aside>
    </div>
  );
}
