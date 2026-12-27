"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Terminal } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PulseScore page error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-amber-500/30 bg-[#10151C] p-8 text-center shadow-2xl">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-extrabold text-white">
        Database or Live Feed Unavailable
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        {error.message || "PulseScore could not connect to PostgreSQL."}
      </p>
      <div className="mt-5 rounded-xl border border-[#222C3A] bg-[#0B0F14] p-4 text-left font-mono text-xs text-slate-300">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 uppercase">
          <Terminal className="h-3.5 w-3.5" />
          Quick Fix
        </div>
        <p className="text-slate-400"># 1. Ensure PostgreSQL is running &amp; .env.local has DATABASE_URL</p>
        <p className="mt-1 text-white">npm run db:start</p>
        <p className="mt-1 text-white">npm run db:setup</p>
      </div>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </button>
    </div>
  );
}
