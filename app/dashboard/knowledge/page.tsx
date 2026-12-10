"use client";

import { useEffect, useState } from "react";
import type { KbCategory, KbEntry } from "@/lib/castTypes";

const CATEGORIES: KbCategory[] = [
  "company",
  "service",
  "faq",
  "process",
  "policy",
  "instruction",
];

const EMPTY = { category: "faq" as KbCategory, title: "", content: "" };

export default function KnowledgePage() {
  const [entries, setEntries] = useState<KbEntry[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState(EMPTY);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/kb");
    if (res.ok) {
      const data = (await res.json()) as { entries: KbEntry[] };
      setEntries(data.entries);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(e: KbEntry) {
    setEditing(e.id);
    setDraft({ category: e.category, title: e.title, content: e.content });
    setCreating(false);
    setError("");
  }

  async function save(id?: string) {
    setError("");
    if (!draft.title.trim() || !draft.content.trim()) {
      setError("Title and content are required.");
      return;
    }
    const res = await fetch(id ? `/api/admin/kb/${id}` : "/api/admin/kb", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Save failed.");
      return;
    }
    setEditing(null);
    setCreating(false);
    setDraft(EMPTY);
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this knowledge base entry?")) return;
    await fetch(`/api/admin/kb/${id}`, { method: "DELETE" });
    await load();
  }

  if (entries === null) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Knowledge Base</h1>
          <p className="mt-1 text-sm text-slate-600">
            The receptionist answers only from these entries. Changes apply to the
            next conversation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreating(true);
            setEditing(null);
            setDraft(EMPTY);
            setError("");
          }}
          className="btn-primary !px-4 !py-2 text-sm"
        >
          + New entry
        </button>
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}

      {creating && (
        <Editor draft={draft} setDraft={setDraft} onSave={() => void save()} onCancel={() => setCreating(false)} saveLabel="Create entry" />
      )}

      <div className="mt-6 space-y-4">
        {entries.map((e) =>
          editing === e.id ? (
            <Editor
              key={e.id}
              draft={draft}
              setDraft={setDraft}
              onSave={() => void save(e.id)}
              onCancel={() => setEditing(null)}
              saveLabel="Save changes"
            />
          ) : (
            <article key={e.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {e.category}
                  </span>
                  <h2 className="mt-2 font-semibold">{e.title}</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(e)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:border-slate-400"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(e.id)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:border-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {e.content}
              </p>
            </article>
          )
        )}
      </div>
    </div>
  );
}

function Editor({
  draft,
  setDraft,
  onSave,
  onCancel,
  saveLabel,
}: {
  draft: { category: KbCategory; title: string; content: string };
  setDraft: (d: { category: KbCategory; title: string; content: string }) => void;
  onSave: () => void;
  onCancel: () => void;
  saveLabel: string;
}) {
  return (
    <div className="card mt-6 space-y-3 !border-brand-600/40">
      <div className="grid gap-3 md:grid-cols-[200px_1fr]">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Category</span>
          <select
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as KbCategory })}
            className="w-full text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Title</span>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="w-full text-sm"
            maxLength={200}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Content</span>
        <textarea
          value={draft.content}
          onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          rows={6}
          className="w-full text-sm"
          maxLength={8000}
        />
      </label>
      <div className="flex gap-2">
        <button type="button" onClick={onSave} className="btn-primary !px-4 !py-2 text-sm">
          {saveLabel}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary !px-4 !py-2 text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}
