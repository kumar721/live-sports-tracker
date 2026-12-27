"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, Sparkles } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { IS_STATIC_MODE, STATIC_DEMO_FAVORITES, STATIC_DEMO_USER } from "@/lib/static-data";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth, pushToast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    if (IS_STATIC_MODE) {
      const userObj = {
        ...STATIC_DEMO_USER,
        email: loginEmail || STATIC_DEMO_USER.email,
        displayName:
          loginEmail === STATIC_DEMO_USER.email
            ? STATIC_DEMO_USER.displayName
            : loginEmail.split("@")[0] || "Sports Fan",
      };
      try {
        localStorage.setItem("pulsescore_user", JSON.stringify(userObj));
        if (!localStorage.getItem("pulsescore_favs")) {
          localStorage.setItem("pulsescore_favs", JSON.stringify(STATIC_DEMO_FAVORITES));
        }
      } catch {}
      await refreshAuth();
      pushToast({
        title: `Welcome back, ${userObj.displayName}!`,
        body: "Signed in on the live interactive demo.",
        type: "info",
      });
      setLoading(false);
      router.push("/");
      return;
    }
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid email or password.");
        return;
      }
      await refreshAuth();
      pushToast({
        title: `Welcome back, ${data.user.displayName}!`,
        body: "Your saved teams and live game-day alerts are synced.",
        type: "info",
      });
      router.push("/");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitLogin(email, password);
  };

  const handleDemo = () => {
    setEmail("demo@pulsescore.app");
    setPassword("DemoPass123!");
    void submitLogin("demo@pulsescore.app", "DemoPass123!");
  };

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-[#222C3A] bg-[#10151C] shadow-2xl md:grid-cols-2">
      {/* Left Brand Panel */}
      <div
        className="flex flex-col justify-between p-8 sm:p-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(16,185,129,0.22), transparent 60%), linear-gradient(160deg, #0D151D 0%, #090C10 100%)",
        }}
      >
        <div>
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg">
            <Activity className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
            Never miss a game-winning moment.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Sign in to save your favorite teams across NBA, NFL, Premier League, and MLB. Receive instant lead-change and scoring updates powered by Server-Sent Events and PostgreSQL.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
            Instant Demo Account
          </p>
          <p className="mt-1 font-mono text-xs text-slate-300">demo@pulsescore.app</p>
          <p className="font-mono text-xs text-slate-400">DemoPass123!</p>
          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try Demo Account (One Click)
          </button>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="p-8 sm:p-10">
        <h2 className="text-xl font-extrabold text-white">Sign In</h2>
        <p className="mt-1 text-xs text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-emerald-400 hover:underline">
            Create one free
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
