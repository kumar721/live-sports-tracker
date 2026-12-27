import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRecord(wins: number, losses: number, ties = 0, leagueId?: string) {
  if (leagueId === "epl") return `${wins}-${ties}-${losses}`;
  if (ties > 0) return `${wins}-${losses}-${ties}`;
  return `${wins}-${losses}`;
}

export function formatPct(pct: number) {
  return pct >= 1 ? "1.000" : pct.toFixed(3).replace(/^0/, "");
}

export const SPORT_CATEGORIES: Array<{ id: string; label: string; emoji: string }> = [
  { id: "all", label: "All Sports", emoji: "🏆" },
  { id: "cricket", label: "Cricket", emoji: "🏏" },
  { id: "kabaddi", label: "Kabaddi", emoji: "🤼" },
  { id: "volleyball", label: "Volleyball", emoji: "🏐" },
  { id: "badminton", label: "Badminton", emoji: "🏸" },
  { id: "table_tennis", label: "Table Tennis", emoji: "🏓" },
  { id: "soccer", label: "Football / Soccer", emoji: "⚽" },
  { id: "basketball", label: "Basketball", emoji: "🏀" },
  { id: "field_hockey", label: "Field Hockey", emoji: "🏑" },
  { id: "hockey", label: "Ice Hockey", emoji: "🏒" },
  { id: "rugby", label: "Rugby", emoji: "🏉" },
  { id: "football", label: "American Football", emoji: "🏈" },
  { id: "baseball", label: "Baseball", emoji: "⚾" },
  { id: "motorsport", label: "Formula 1", emoji: "🏎️" },
  { id: "mma", label: "MMA / UFC", emoji: "🥊" },
  { id: "tennis", label: "Tennis", emoji: "🎾" },
  { id: "golf", label: "Golf", emoji: "⛳" },
];

export function formatPeriodLabel(period: number, leagueId: string, status: string) {
  if (status === "final") return "FINAL";
  if (status === "halftime") return "HALFTIME";
  if (status === "scheduled") return "UPCOMING";
  if (leagueId === "epl" || leagueId === "ucl" || leagueId === "pkl" || leagueId === "rugby") {
    return period === 1 ? "1ST HALF" : "2ND HALF";
  }
  if (leagueId === "mlb") return `INN ${period}`;
  if (leagueId === "nhl") return period > 3 ? `OT${period - 3}` : `P${Math.max(1, period)}`;
  if (leagueId === "ipl") return period === 1 ? "1ST INN" : "2ND INN";
  if (leagueId === "f1") return `LAP ${Math.max(1, period)}`;
  if (leagueId === "ufc") return `RD ${Math.max(1, period)}`;
  if (leagueId === "atp" || leagueId === "vnl") return `SET ${Math.max(1, period)}`;
  if (leagueId === "bwf" || leagueId === "wtt") return `GAME ${Math.max(1, period)}`;
  if (leagueId === "pga") return `RD ${Math.max(1, period)}`;
  if (period > 4 && (leagueId === "nba" || leagueId === "wnba" || leagueId === "nfl")) {
    return `OT${period - 4}`;
  }
  return `Q${Math.max(1, period)}`;
}

export function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 10) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function formatGameTime(iso: string) {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatGameDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === now.toDateString()) return "Today";
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
