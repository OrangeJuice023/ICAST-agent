"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lead, LeadStatus } from "@/lib/castTypes";
import StatusPill from "@/components/StatusPill";

const STATUSES: ("" | LeadStatus)[] = ["", "new", "contacted", "resolved"];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("");

  useEffect(() => {
    fetch("/api/admin/leads")
      .then(async (r) => ((await r.json()) as { leads: Lead[] }).leads)
      .then(setLeads)
      .catch(() => setLeads([]));
  }, []);

  if (leads === null) return <p className="text-slate-500">Loading…</p>;
  const shown = status ? leads.filter((l) => l.status === status) : leads;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Leads</h1>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus | "")}
          aria-label="Filter by status"
          className="text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "" ? "All statuses" : s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No leads match.</p>
      ) : (
        <ul className="card mt-6 divide-y divide-slate-100 !p-0">
          {shown.map((l) => (
            <li key={l.id}>
              <Link
                href={`/dashboard/leads/${l.id}`}
                className="block px-5 py-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{l.name ?? "Unknown"}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(l.createdAt).toLocaleString()} · {l.source}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <StatusPill status={l.status} />
                  {l.serviceInterest && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {l.serviceInterest}
                    </span>
                  )}
                </div>
                {l.requirements && (
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{l.requirements}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

