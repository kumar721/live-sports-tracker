"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type {
  GameDTO,
  NotificationDTO,
  NotificationPrefsDTO,
  StreamUpdatePayload,
  UserDTO,
} from "@/lib/types";
import {
  createStaticTick,
  getStaticGames,
  IS_STATIC_MODE,
  STATIC_DEMO_FAVORITES,
  STATIC_DEMO_USER,
} from "@/lib/static-data";

interface ToastItem {
  id: string;
  title: string;
  body: string;
  gameId?: string;
  type: "score" | "info" | "error";
}

interface ScoreFlash {
  timestamp: number;
  teamId: string | null;
  isLeadChange: boolean;
}

interface AppContextValue {
  user: UserDTO | null;
  authLoading: boolean;
  favoriteTeamIds: Set<string>;
  unreadCount: number;
  notifications: NotificationDTO[];
  preferences: NotificationPrefsDTO;
  sseStatus: "connecting" | "live" | "offline";
  lastUpdate: StreamUpdatePayload | null;
  scoreFlashes: Record<string, ScoreFlash>;
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  refreshAuth: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  toggleFavorite: (teamId: string, teamName?: string) => Promise<boolean>;
  markNotificationRead: (id?: string) => Promise<void>;
  updatePreferences: (patch: Partial<NotificationPrefsDTO>) => Promise<void>;
  logout: () => Promise<void>;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  triggerSync: (mode?: "sync" | "tick") => Promise<void>;
}

const DEFAULT_PREFS: NotificationPrefsDTO = {
  scoreAlerts: true,
  gameStartAlerts: true,
  finalScoreAlerts: true,
  leadChangeAlerts: true,
  newsAlerts: false,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [favoriteTeamIds, setFavoriteTeamIds] = useState<Set<string>>(new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [preferences, setPreferences] = useState<NotificationPrefsDTO>(DEFAULT_PREFS);
  const [sseStatus, setSseStatus] = useState<"connecting" | "live" | "offline">("connecting");
  const [lastUpdate, setLastUpdate] = useState<StreamUpdatePayload | null>(null);
  const [scoreFlashes, setScoreFlashes] = useState<Record<string, ScoreFlash>>({});
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const userIdRef = useRef<string | null>(null);
  const staticGamesRef = useRef<GameDTO[]>([]);

  useEffect(() => {
    userIdRef.current = user?.id ?? null;
  }, [user]);

  const applyScoreFlash = useCallback((gameId: string, scoringTeamId: string | null | undefined, isLeadChange: boolean) => {
    if (!scoringTeamId) return;
    const ts = Date.now();
    setScoreFlashes((prev) => ({
      ...prev,
      [gameId]: { timestamp: ts, teamId: scoringTeamId, isLeadChange },
    }));
    setTimeout(() => {
      setScoreFlashes((prev) => {
        if (prev[gameId]?.timestamp !== ts) return prev;
        const next = { ...prev };
        delete next[gameId];
        return next;
      });
    }, 1600);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 3));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (IS_STATIC_MODE || !userIdRef.current) return;
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
      if (data.preferences) setPreferences(data.preferences);
    } catch {
      // ignore transient errors
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    if (IS_STATIC_MODE) {
      try {
        const storedUser = localStorage.getItem("pulsescore_user");
        const storedFavs = localStorage.getItem("pulsescore_favs");
        const storedPrefs = localStorage.getItem("pulsescore_prefs");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser) as UserDTO;
          setUser(parsedUser);
          userIdRef.current = parsedUser.id;
          const favs = storedFavs ? (JSON.parse(storedFavs) as string[]) : STATIC_DEMO_FAVORITES;
          setFavoriteTeamIds(new Set(favs));
          if (storedPrefs) setPreferences(JSON.parse(storedPrefs));
        } else {
          setUser(null);
          userIdRef.current = null;
          setFavoriteTeamIds(new Set());
        }
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
      return;
    }
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setFavoriteTeamIds(new Set());
        setUnreadCount(0);
        setNotifications([]);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
      setFavoriteTeamIds(new Set(data.favoriteTeamIds ?? []));
      setUnreadCount(data.unreadCount ?? 0);
      if (data.preferences) setPreferences(data.preferences);
      if (data.user?.id) {
        userIdRef.current = data.user.id;
        await refreshNotifications();
      } else {
        setNotifications([]);
      }
    } catch {
      // leave state unchanged on network hiccup
    } finally {
      setAuthLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  // Global real-time SSE connection (or in-browser live simulation on GitHub Pages)
  useEffect(() => {
    if (IS_STATIC_MODE) {
      staticGamesRef.current = getStaticGames();
      setSseStatus("live");
      const timer = setInterval(() => {
        const res = createStaticTick(staticGamesRef.current);
        if (!res) return;
        staticGamesRef.current = res.updatedGames;
        setLastUpdate(res.payload);
        applyScoreFlash(
          res.payload.gameId ?? "",
          res.payload.scoringTeamId,
          Boolean(res.payload.isLeadChange)
        );
      }, 3500);
      return () => clearInterval(timer);
    }

    let es: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      setSseStatus("connecting");
      es = new EventSource("/api/games/stream");

      es.onopen = () => {
        if (!unmounted) setSseStatus("live");
      };

      es.onmessage = (event) => {
        if (unmounted) return;
        try {
          const payload = JSON.parse(event.data) as StreamUpdatePayload;
          if (payload.type === "connected") {
            setSseStatus("live");
            return;
          }
          if (payload.type === "game_update" && payload.gameId) {
            setLastUpdate(payload);
            setSseStatus("live");

            if (payload.scoringTeamId) {
              const flashId = payload.gameId;
              const ts = Date.now();
              setScoreFlashes((prev) => ({
                ...prev,
                [flashId]: {
                  timestamp: ts,
                  teamId: payload.scoringTeamId ?? null,
                  isLeadChange: Boolean(payload.isLeadChange),
                },
              }));
              setTimeout(() => {
                setScoreFlashes((prev) => {
                  if (prev[flashId]?.timestamp !== ts) return prev;
                  const next = { ...prev };
                  delete next[flashId];
                  return next;
                });
              }, 1600);
            }

            if (
              userIdRef.current &&
              payload.affectedUserIds?.includes(userIdRef.current)
            ) {
              void refreshNotifications();
              if (payload.play) {
                pushToast({
                  title: payload.isLeadChange ? "Lead Change Alert" : "Game-Day Update",
                  body: payload.play.headline,
                  gameId: payload.gameId,
                  type: "score",
                });
              }
            }
          }
        } catch {
          // ignore malformed payload
        }
      };

      es.onerror = () => {
        if (unmounted) return;
        setSseStatus("offline");
        es?.close();
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();
    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      es?.close();
    };
  }, [applyScoreFlash, pushToast, refreshNotifications]);

  const toggleFavorite = useCallback(
    async (teamId: string, teamName?: string) => {
      if (!user) {
        pushToast({
          title: "Sign in to follow teams",
          body: "Create a free profile to save teams and receive live game-day alerts.",
          type: "info",
        });
        return false;
      }

      const isCurrentlyFav = favoriteTeamIds.has(teamId);
      // Optimistic update
      const nextFavs = new Set(favoriteTeamIds);
      if (isCurrentlyFav) nextFavs.delete(teamId);
      else nextFavs.add(teamId);
      setFavoriteTeamIds(nextFavs);

      if (IS_STATIC_MODE) {
        try {
          localStorage.setItem("pulsescore_favs", JSON.stringify(Array.from(nextFavs)));
        } catch {}
        pushToast({
          title: isCurrentlyFav ? "Team unfollowed" : "Team saved to profile",
          body: isCurrentlyFav
            ? `Removed ${teamName ?? teamId} from your game-day alerts.`
            : `Live score updates enabled for ${teamName ?? teamId}.`,
          type: "info",
        });
        return !isCurrentlyFav;
      }

      try {
        const res = isCurrentlyFav
          ? await fetch(`/api/favorites/${teamId}`, { method: "DELETE" })
          : await fetch("/api/favorites", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ teamId, alertsEnabled: true }),
            });
        if (!res.ok) throw new Error("Failed");

        pushToast({
          title: isCurrentlyFav ? "Team unfollowed" : "Team saved to profile",
          body: isCurrentlyFav
            ? `Removed ${teamName ?? teamId} from your game-day alerts.`
            : `Live score updates enabled for ${teamName ?? teamId}.`,
          type: "info",
        });
        return !isCurrentlyFav;
      } catch {
        // revert
        setFavoriteTeamIds((prev) => {
          const next = new Set(prev);
          if (isCurrentlyFav) next.add(teamId);
          else next.delete(teamId);
          return next;
        });
        pushToast({
          title: "Update failed",
          body: "Could not save favorite team right now.",
          type: "error",
        });
        return isCurrentlyFav;
      }
    },
    [favoriteTeamIds, pushToast, user]
  );

  const markNotificationRead = useCallback(async (id?: string) => {
    if (IS_STATIC_MODE) {
      setNotifications((prev) =>
        prev.map((n) => (!id || n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => (id ? Math.max(0, prev - 1) : 0));
      return;
    }
    if (!userIdRef.current) return;
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { notificationId: id } : { markAllRead: true }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // ignore
    }
  }, []);

  const updatePreferences = useCallback(
    async (patch: Partial<NotificationPrefsDTO>) => {
      if (IS_STATIC_MODE) {
        setPreferences((prev) => {
          const next = { ...prev, ...patch };
          try {
            localStorage.setItem("pulsescore_prefs", JSON.stringify(next));
          } catch {}
          return next;
        });
        pushToast({
          title: "Alert preferences saved",
          body: "Saved locally in demo mode.",
          type: "info",
        });
        return;
      }
      if (!userIdRef.current) return;
      setPreferences((prev) => ({ ...prev, ...patch }));
      try {
        const res = await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferences: patch }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.preferences) setPreferences(data.preferences);
        pushToast({
          title: "Alert preferences saved",
          body: "Your game-day notification settings are updated.",
          type: "info",
        });
      } catch {
        // ignore
      }
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    if (IS_STATIC_MODE) {
      try {
        localStorage.removeItem("pulsescore_user");
      } catch {}
    } else {
      await fetch("/api/auth/logout", { method: "POST" });
    }
    setUser(null);
    setFavoriteTeamIds(new Set());
    setNotifications([]);
    setUnreadCount(0);
    setNotificationsOpen(false);
    pushToast({
      title: "Signed out",
      body: "You have been safely signed out.",
      type: "info",
    });
  }, [pushToast]);

  const triggerSync = useCallback(
    async (mode: "sync" | "tick" = "sync") => {
      if (IS_STATIC_MODE) {
        const res = createStaticTick(staticGamesRef.current);
        if (res) {
          staticGamesRef.current = res.updatedGames;
          setLastUpdate(res.payload);
          applyScoreFlash(
            res.payload.gameId ?? "",
            res.payload.scoringTeamId,
            Boolean(res.payload.isLeadChange)
          );
          if (userIdRef.current && res.payload.play) {
            const notif: NotificationDTO = {
              id: `n-${Date.now()}`,
              teamId: res.payload.scoringTeamId ?? null,
              gameId: res.payload.gameId ?? null,
              type: res.payload.isLeadChange ? "lead_change" : "score",
              title: res.payload.isLeadChange ? "Lead Change!" : "Live Score Update",
              body: res.payload.play.description,
              isRead: false,
              createdAt: new Date().toISOString(),
            };
            setNotifications((prev) => [notif, ...prev].slice(0, 25));
            setUnreadCount((c) => c + 1);
          }
          if (mode === "sync") {
            pushToast({
              title: "Scoreboard refreshed",
              body: res.payload.play?.headline ?? "Live demo play triggered.",
              type: "info",
            });
          }
        }
        return;
      }
      try {
        const res = await fetch("/api/games/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (mode === "sync") {
          pushToast({
            title: "Scoreboard refreshed",
            body: data.message ?? "Synced latest game data.",
            type: "info",
          });
        }
      } catch {
        pushToast({
          title: "Sync error",
          body: "Could not reach scoreboard sync endpoint.",
          type: "error",
        });
      }
    },
    [pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        favoriteTeamIds,
        unreadCount,
        notifications,
        preferences,
        sseStatus,
        lastUpdate,
        scoreFlashes,
        notificationsOpen,
        setNotificationsOpen,
        refreshAuth,
        refreshNotifications,
        toggleFavorite,
        markNotificationRead,
        updatePreferences,
        logout,
        pushToast,
        triggerSync,
      }}
    >
      {children}
      {/* Live Toast Notifications */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-slide-in pointer-events-auto rounded-xl border border-[#222C3A] bg-[#10151C]/95 p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={
                  toast.type === "score"
                    ? "mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-live-pulse"
                    : toast.type === "error"
                      ? "mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-500"
                      : "mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-400"
                }
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold tracking-wide text-white uppercase">
                  {toast.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                  {toast.body}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
