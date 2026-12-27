"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Calendar,
  LogOut,
  RefreshCw,
  Star,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { LiveTicker } from "./LiveTicker";
import { NotificationsDrawer } from "./NotificationsDrawer";
import { useApp } from "./AppProvider";
import { IS_STATIC_MODE } from "@/lib/static-data";
import { cn, getInitials } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Scores", icon: Activity },
  { href: "/schedules", label: "Schedules", icon: Calendar },
  { href: "/standings", label: "Standings", icon: Trophy },
  { href: "/players", label: "Players", icon: Users },
  { href: "/profile", label: "My Teams", icon: Star },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    user,
    favoriteTeamIds,
    unreadCount,
    sseStatus,
    setNotificationsOpen,
    logout,
    triggerSync,
  } = useApp();
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    await triggerSync("sync");
    setTimeout(() => setSyncing(false), 500);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-[#1E2735] bg-[#090C10]/90 backdrop-blur-xl">
        <LiveTicker />
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand + Nav */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
                <Activity className="h-5 w-5 text-slate-950" strokeWidth={2.75} />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-tight text-white">
                  Pulse<span className="text-emerald-400">Score</span>
                </span>
                <span className="text-[9px] font-semibold tracking-widest text-slate-500 uppercase">
                  Live Center
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname.startsWith("/games/")
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#161E29] text-white shadow-inner ring-1 ring-[#2A3648]"
                        : "text-slate-400 hover:bg-[#121821] hover:text-slate-200"
                    )}
                  >
                    <Icon
                      className={cn("h-4 w-4", active ? "text-emerald-400" : "text-slate-500")}
                    />
                    <span>{item.label}</span>
                    {item.href === "/profile" && favoriteTeamIds.size > 0 && (
                      <span className="ml-0.5 rounded-full bg-amber-400/15 px-1.5 py-0.2 font-mono text-[10px] font-bold text-amber-300">
                        {favoriteTeamIds.size}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* SSE Live Indicator */}
            <div
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase sm:inline-flex",
                sseStatus === "live"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : sseStatus === "connecting"
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-400"
              )}
              title="Real-time Server-Sent Events stream status"
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  sseStatus === "live"
                    ? "bg-emerald-400 animate-live-pulse"
                    : sseStatus === "connecting"
                      ? "bg-amber-400"
                      : "bg-rose-500"
                )}
              />
              {sseStatus === "live"
                ? IS_STATIC_MODE
                  ? "Live Demo"
                  : "SSE Live"
                : sseStatus === "connecting"
                  ? "Connecting"
                  : "Reconnecting"}
            </div>

            <button
              type="button"
              onClick={handleSync}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#202A38] bg-[#10151C] text-slate-400 transition hover:border-[#324156] hover:text-white"
              title="Sync Sports API / advance live feed"
              aria-label="Sync scoreboard"
            >
              <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin text-emerald-400")} />
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#202A38] bg-[#10151C] text-slate-300 transition hover:border-[#324156] hover:text-white"
              aria-label="Open notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#202A38] bg-[#10151C] py-1 pr-3 pl-1.5 text-xs font-semibold text-white transition hover:border-[#324156]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-[11px] font-extrabold text-emerald-300">
                    {getInitials(user.displayName)}
                  </span>
                  <span className="hidden max-w-[110px] truncate sm:inline">
                    {user.displayName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#202A38] bg-[#10151C] text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <User className="h-3.5 w-3.5" />
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <nav className="flex items-center justify-around border-t border-[#1A222E] px-2 py-1.5 md:hidden">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/games/")
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold",
                  active ? "text-emerald-400" : "text-slate-500"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-[#1A222E] bg-[#070A0E] py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            <span className="font-bold text-slate-300">PulseScore</span> · Real-time Sports Tracker built with Next.js, ESPN Sports API, SSE, and PostgreSQL.
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            API Health: <Link href="/api/health" className="text-emerald-400 hover:underline">/api/health</Link>
          </p>
        </div>
      </footer>

      <NotificationsDrawer />
    </div>
  );
}
