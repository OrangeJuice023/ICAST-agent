"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Overview {
  totals: { calls: number; websiteInquiries: number; newLeads: number; followUps: number };
  recent: { type: "call" | "lead"; id: string; at: string; label: string }[];
}

export default function DashboardHome() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load.");
        return (await r.json()) as Overview;
      })
      .then(setData)
      .catch(() => setError("Couldn't load dashboard data."));
  }, []);

  if (error) return <p role="alert" className="text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading…</p>;

  const cards = [
    { label: "Total calls", value: data.totals.calls, href: "/dashboard/calls" },
    { label: "Website inquiries", value: data.totals.websiteInquiries, href: "/dashboard/leads" },
    { label: "New leads", value: data.totals.newLeads, href: "/dashboard/leads" },
    { label: "Calls needing follow-up", value: data.totals.followUps, href: "/dashboard/calls" },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card transition-colors hover:border-brand-600/50">
            <p className="text-sm font-medium text-slate-500">{c.label}</p>
            <p className="mt-1 font-display text-4xl font-bold">{c.value}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 text-xl font-semibold">Recent activity</h2>
      {data.recent.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">
          No activity yet. Try the <Link href="/demo" className="font-medium text-brand-700 underline">call simulator</Link> or
          send a test message through the <Link href="/contact" className="font-medium text-brand-700 underline">contact form</Link>.
        </p>
      ) : (
        <ul className="card mt-4 divide-y divide-slate-100 !p-0">
          {data.recent.map((a) => (
            <li key={`${a.type}-${a.id}`}>
              <Link
                href={a.type === "call" ? `/dashboard/calls/${a.id}` : `/dashboard/leads/${a.id}`}
                className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-slate-50"
              >
                <span className="text-sm">
                  <span
                    className={`mr-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                      a.type === "call" ? "bg-slate-100 text-slate-700" : "bg-brand-100 text-brand-800"
                    }`}
                  >
                    {a.type}
                  </span>
                  {a.label}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {new Date(a.at).toLocaleString()}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
