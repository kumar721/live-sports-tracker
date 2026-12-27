"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { IS_STATIC_MODE, STATIC_DEMO_FAVORITES } from "@/lib/static-data";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth, pushToast } = useApp();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [favoriteLeague, setFavoriteLeague] = useState("nba");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (IS_STATIC_MODE) {
      try {
        localStorage.setItem(
          "pulsescore_user",
          JSON.stringify({
            id: `user-${Date.now()}`,
            email,
            displayName,
            favoriteLeague,
            timezone: "UTC",
            createdAt: new Date().toISOString(),
          })
        );
        localStorage.setItem("pulsescore_favs", JSON.stringify(STATIC_DEMO_FAVORITES));
      } catch {}
      await refreshAuth();
      pushToast({
        title: "Account created!",
        body: "Welcome to PulseScore live demo.",
        type: "info",
      });
      setLoading(false);
      router.push("/profile");
      return;
    }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password, favoriteLeague }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create account.");
        return;
      }
      await refreshAuth();
      pushToast({
        title: "Account created!",
        body: "Welcome to PulseScore. Customize your favorite teams in My Teams.",
        type: "info",
      });
      router.push("/profile");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-[#222C3A] bg-[#10151C] shadow-2xl md:grid-cols-2">
      <div
        className="flex flex-col justify-between p-8 sm:p-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(56,189,248,0.18), transparent 60%), linear-gradient(160deg, #0D151D 0%, #090C10 100%)",
        }}
      >
        <div>
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg">
            <Activity className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
            Your personalized sports HQ.
          </h1>
          <ul className="mt-6 space-y-3 text-sm text-slate-300">
            {[
              "Real-time SSE live scores & play-by-play",
              "Save favorite teams across 4 major leagues",
              "Custom score, lead-change & final alerts",
              "PostgreSQL-backed sessions & preferences",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="p-8 sm:p-10">
        <h2 className="text-xl font-extrabold text-white">Create Account</h2>
        <p className="mt-1 text-xs text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-emerald-400 hover:underline">
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Display Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Jordan Hayes"
              className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none"
            />
          </label>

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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Favorite League</span>
            <select
              value={favoriteLeague}
              onChange={(e) => setFavoriteLeague(e.target.value)}
              className="w-full rounded-xl border border-[#222C3A] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
            >
              <option value="nba">NBA — Basketball</option>
              <option value="nfl">NFL — Football</option>
              <option value="epl">EPL — Premier League</option>
              <option value="ucl">UCL — Champions League</option>
              <option value="mlb">MLB — Baseball</option>
              <option value="nhl">NHL — Ice Hockey</option>
              <option value="ipl">Cricket — IPL T20</option>
              <option value="pkl">Kabaddi — Pro Kabaddi League</option>
              <option value="vnl">Volleyball — Nations League</option>
              <option value="bwf">Badminton — BWF World Tour</option>
              <option value="wtt">Table Tennis — WTT Tour</option>
              <option value="fih">Field Hockey — FIH Pro League</option>
              <option value="rugby">Rugby — International Test</option>
              <option value="f1">F1 — Formula 1</option>
              <option value="ufc">UFC — MMA</option>
              <option value="atp">Tennis — ATP Tour</option>
              <option value="pga">Golf — PGA Tour</option>
              <option value="wnba">WNBA — Women&apos;s Basketball</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
