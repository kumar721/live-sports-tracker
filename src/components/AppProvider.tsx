"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type {
  NotificationDTO,
  NotificationPrefsDTO,
  StreamUpdatePayload,
  UserDTO,
} from "@/lib/types";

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

  useEffect(() => {
    userIdRef.current = user?.id ?? null;
  }, [user]);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 3));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!userIdRef.current) return;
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

  // Global real-time SSE connection
  useEffect(() => {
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
  }, [pushToast, refreshNotifications]);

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
      setFavoriteTeamIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlyFav) next.delete(teamId);
        else next.add(teamId);
        return next;
      });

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
    await fetch("/api/auth/logout", { method: "POST" });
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
