import Link from "next/link";
import { Activity } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-[#222C3A] bg-[#10151C] p-12 text-center">
      <Activity className="mb-4 h-10 w-10 text-emerald-400" />
      <h1 className="text-2xl font-extrabold text-white">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-400">
        That matchup or page isn&apos;t on today&apos;s slate.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
      >
        Back to Live Scores
      </Link>
    </div>
  );
}
