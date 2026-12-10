"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/dashboard";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Login failed.");
        setSending(false);
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm py-20">
      <h1 className="font-display text-3xl font-bold">Dashboard login</h1>
      <p className="mt-2 text-sm text-slate-600">
        Internal access for the CAST team.
      </p>
      <form onSubmit={submit} className="card mt-6 space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Admin password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full"
            autoComplete="current-password"
            autoFocus
          />
        </label>
        {error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary w-full" disabled={sending}>
          {sending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
