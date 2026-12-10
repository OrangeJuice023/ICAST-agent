"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lead, LeadStatus } from "@/lib/castTypes";
import StatusPill from "@/components/StatusPill";

export default function LeadDetailPage({ params }: { params: { id: string } }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch(`/api/admin/leads/${params.id}`);
    if (res.ok) {
      const data = (await res.json()) as { lead: Lead };
      setLead(data.lead);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    const res = await fetch(`/api/admin/leads/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead: Lead };
      setLead(data.lead);
      setNote("");
    }
    setSaving(false);
  }

  if (!lead) return <p className="text-slate-500">Loading…</p>;

  const fields: [string, string | undefined][] = [
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Company", lead.company],
    ["Service interest", lead.serviceInterest],
    ["Reason", lead.reason],
    ["Callback time", lead.callbackTime],
    ["Source", lead.source],
    ["First seen", new Date(lead.createdAt).toLocaleString()],
  ];

  return (
    <div>
      <Link href="/dashboard/leads" className="text-sm font-medium text-brand-700 hover:underline">
        ← All leads
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{lead.name ?? "Unknown"}</h1>
        <StatusPill status={lead.status} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <section className="card">
            <h2 className="font-semibold">Details</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            {lead.requirements && (
              <div className="mt-4">
                <h3 className="text-xs uppercase tracking-wide text-slate-500">Requirements</h3>
                <p className="mt-1 text-sm leading-relaxed">{lead.requirements}</p>
              </div>
            )}
            {lead.callId && (
              <p className="mt-4 text-sm">
                <Link href={`/dashboard/calls/${lead.callId}`} className="font-medium text-brand-700 hover:underline">
                  View source call →
                </Link>
              </p>
            )}
          </section>
          <section className="card">
            <h2 className="font-semibold">Follow-up notes</h2>
            {lead.notes.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No notes yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {lead.notes.map((n, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <p>{n.text}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a follow-up note…"
                aria-label="Add a follow-up note"
                className="min-w-0 flex-1 text-sm"
                maxLength={2000}
              />
              <button
                type="button"
                disabled={saving || !note.trim()}
                onClick={() => void patch({ note: note.trim() })}
                className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </section>
        </div>
        <section className="card h-fit">
          <h2 className="font-semibold">Status</h2>
          <div className="mt-3 space-y-2">
            {(["new", "contacted", "resolved"] as LeadStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                disabled={saving || lead.status === s}
                onClick={() => void patch({ status: s })}
                className={`w-full rounded-lg border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                  lead.status === s
                    ? "border-brand-600 bg-brand-50 text-brand-800"
                    : "border-slate-200 hover:border-brand-600/50"
                }`}
              >
                {s[0].toUpperCase() + s.slice(1)}
                {lead.status === s ? " ✓" : ""}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
