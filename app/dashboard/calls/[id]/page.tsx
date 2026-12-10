"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CallRecord } from "@/lib/castTypes";

export default function CallDetailPage({ params }: { params: { id: string } }) {
  const [call, setCall] = useState<CallRecord | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch(`/api/admin/calls/${params.id}`);
    if (res.ok) {
      const data = (await res.json()) as { call: CallRecord };
      setCall(data.call);
      setNote(data.call.staffNote ?? "");
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    await fetch(`/api/admin/calls/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    await load();
    setSaving(false);
  }

  if (!call) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <Link href="/dashboard/calls" className="text-sm font-medium text-brand-700 hover:underline">
        ← All calls
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold">
        {call.callerName ?? call.callerPhone}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {new Date(call.startedAt).toLocaleString()}
        {call.durationSec != null ? ` · ${Math.round(call.durationSec / 60)} min` : ""} ·{" "}
        {call.channel === "phone" ? "Phone call" : "Simulated / web"} · {call.outcome.replace(/_/g, " ")}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {call.summary && (
            <section className="card">
              <h2 className="font-semibold">Summary</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{call.summary}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Intent</dt>
                  <dd className="font-medium">{call.intent ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Resolved</dt>
                  <dd className="font-medium">{call.resolved == null ? "—" : call.resolved ? "Yes" : "No"}</dd>
                </div>
              </dl>
            </section>
          )}
          <section className="card">
            <h2 className="font-semibold">Transcript</h2>
            {call.transcript.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No transcript recorded.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {call.transcript.map((t, i) => (
                  <li
                    key={i}
                    className={`max-w-[90%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                      t.role === "caller" ? "bg-slate-100" : "ml-auto bg-brand-50"
                    }`}
                  >
                    <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {t.role === "caller" ? "Caller" : "Receptionist"}
                    </span>
                    {t.text}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
        <div className="space-y-6">
          <section className="card">
            <h2 className="font-semibold">Follow-up</h2>
            <p className="mt-1 text-sm text-slate-600">
              {call.followUpNeeded ? "This call was flagged for follow-up." : "No follow-up flagged."}
            </p>
            <button
              type="button"
              disabled={saving || !call.followUpNeeded}
              onClick={() => void patch({ followUpDone: !call.followUpDone })}
              className="btn-secondary mt-3 w-full text-sm disabled:opacity-50"
            >
              {call.followUpDone ? "Reopen follow-up" : "Mark followed up"}
            </button>
          </section>
          <section className="card">
            <h2 className="font-semibold">Staff note</h2>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="mt-2 w-full text-sm"
              placeholder="Internal note about this call…"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => void patch({ staffNote: note })}
              className="btn-primary mt-3 w-full text-sm"
            >
              {saving ? "Saving…" : "Save note"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
