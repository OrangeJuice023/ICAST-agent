"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CallRecord } from "@/lib/castTypes";

export default function CallsPage() {
  const [calls, setCalls] = useState<CallRecord[] | null>(null);
  const [onlyFollowUps, setOnlyFollowUps] = useState(false);

  useEffect(() => {
    fetch("/api/admin/calls")
      .then(async (r) => ((await r.json()) as { calls: CallRecord[] }).calls)
      .then(setCalls)
      .catch(() => setCalls([]));
  }, []);

  if (calls === null) return <p className="text-slate-500">Loading…</p>;
  const shown = onlyFollowUps ? calls.filter((c) => c.followUpNeeded && !c.followUpDone) : calls;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Calls</h1>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={onlyFollowUps}
            onChange={(e) => setOnlyFollowUps(e.target.checked)}
          />
          Needs follow-up only
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No calls match.</p>
      ) : (
        <ul className="card mt-6 divide-y divide-slate-100 !p-0">
          {shown.map((c) => (
            <li key={c.id}>
              <Link
                href={`/dashboard/calls/${c.id}`}
                className="block px-5 py-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{c.callerName ?? c.callerPhone}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(c.startedAt).toLocaleString()}
                    {c.durationSec != null ? ` · ${Math.round(c.durationSec / 60)} min` : ""}
                    {c.channel === "web" ? " · simulated" : ""}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {c.outcome.replace(/_/g, " ")}
                  </span>
                  {c.followUpNeeded && !c.followUpDone && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                      follow-up needed
                    </span>
                  )}
                  {c.followUpDone && (
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 font-semibold text-brand-800">
                      followed up
                    </span>
                  )}
                </div>
                {c.summary && (
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{c.summary}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
