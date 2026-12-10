"use client";

import { useEffect, useState } from "react";
import type { Setting } from "@/lib/castTypes";

const FIELDS: { key: string; label: string; hint: string; multiline?: boolean }[] = [
  { key: "transferNumber", label: "Sales transfer number", hint: "E.164 format, e.g. +14085551234. Empty = transfers disabled; the receptionist takes messages instead." },
  { key: "greeting", label: "Receptionist greeting", hint: "First line for new callers.", multiline: true },
  { key: "operatingHours", label: "Operating hours", hint: "Free text, e.g. Mon–Fri, 9am–6pm ET." },
  { key: "contactEmail", label: "Contact email", hint: "Quoted by the receptionist when asked." },
  { key: "contactPhone", label: "Contact phone", hint: "Quoted by the receptionist when asked." },
  { key: "address", label: "Office address", hint: "" },
  { key: "companyName", label: "Company name", hint: "" },
  { key: "bookingUrl", label: "Booking URL", hint: "Discovery-call link shared in chat conversations." },
];

export default function SettingsPage() {
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (r) => ((await r.json()) as { settings: Setting[] }).settings)
      .then((list) => {
        const map: Record<string, string> = {};
        for (const s of list) map[s.key] = s.value;
        setValues(map);
      })
      .catch(() => setValues({}));
  }, []);

  async function save(key: string) {
    if (!values) return;
    setError("");
    setSaved(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value: values[key] ?? "" }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Save failed.");
      return;
    }
    setSaved(key);
  }

  if (values === null) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-slate-600">
        Changes take effect on the next call or conversation.
      </p>
      {error && (
        <p className="mt-4 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
      <div className="mt-6 space-y-4">
        {FIELDS.map((f) => (
          <div key={f.key} className="card">
            <label className="block">
              <span className="font-semibold">{f.label}</span>
              {f.hint && <span className="mt-0.5 block text-xs text-slate-500">{f.hint}</span>}
              {f.multiline ? (
                <textarea
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                  rows={3}
                  className="mt-2 w-full text-sm"
                />
              ) : (
                <input
                  type="text"
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                  className="mt-2 w-full text-sm"
                />
              )}
            </label>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => void save(f.key)}
                className="btn-primary !px-4 !py-2 text-sm"
              >
                Save
              </button>
              {saved === f.key && (
                <span className="text-sm font-medium text-brand-700" role="status">
                  Saved ✓
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
