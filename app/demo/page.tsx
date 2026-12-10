"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface Turn {
  role: "caller" | "agent";
  text: string;
}

// Call simulator: drives the real receptionist brain (/api/chat) turn by
// turn and saves the result as a clearly-labeled simulated call record.
// No real phone call is placed here — connect Twilio for live calls.
export default function DemoPage() {
  const [turns, setTurns] = useState<Turn[]>([
    { role: "agent", text: "Thank you for calling CAST. How can I help you today?" },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [ended, setEnded] = useState<string | null>(null);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns]);

  async function send() {
    const text = draft.trim();
    if (!text || sending || ended) return;
    setDraft("");
    setSending(true);
    setError("");
    const next = [...turns, { role: "caller" as const, text }];
    setTurns(next);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text }),
      });
      const data = (await res.json()) as {
        reply?: string;
        conversationId?: string;
        error?: string;
      };
      if (data.conversationId) setConversationId(data.conversationId);
      setTurns([...next, { role: "agent", text: data.reply ?? data.error ?? "Error." }]);
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSending(false);
    }
  }

  async function endCall() {
    if (!conversationId || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/demo/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId }),
      });
      const data = (await res.json()) as { ok?: boolean; callId?: string; error?: string };
      if (data.ok && data.callId) setEnded(data.callId);
      else setError(data.error ?? "Couldn't save the call.");
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="container-page max-w-3xl py-14">
      <p className="eyebrow">Call simulator</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">
        Try the receptionist
      </h1>
      <p className="mt-3 text-slate-600">
        This drives the <strong>real receptionist brain</strong> used by the voice
        agent — same knowledge base, same lead capture. Ending the call saves a{" "}
        <strong>simulated</strong> call record to the dashboard. No real phone call
        is placed; connect a Twilio number for live calls.
      </p>

      <div className="card mt-8">
        <div className="mb-4 flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="waveform" aria-hidden>
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="text-sm font-medium text-slate-600">
            {ended ? "Call ended — record saved" : "Live simulation"}
          </p>
        </div>
        <div className="h-80 space-y-3 overflow-y-auto pr-1">
          {turns.map((t, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                t.role === "caller"
                  ? "ml-auto bg-brand-600 text-white"
                  : "bg-slate-100 text-ink"
              }`}
            >
              <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wide opacity-70">
                {t.role === "caller" ? "Caller (you)" : "Receptionist"}
              </span>
              {t.text}
            </div>
          ))}
          {sending && (
            <div className="typing-dots flex w-fit gap-1 rounded-lg bg-slate-100 px-3 py-3">
              <span />
              <span />
              <span />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        {error && (
          <p className="mt-3 text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        {ended ? (
          <div className="mt-4 rounded-lg bg-brand-50 p-4 text-sm">
            <p className="font-semibold text-brand-800">Simulated call saved.</p>
            <p className="mt-1 text-slate-600">
              Call ID <code className="text-xs">{ended}</code> — view it with its
              summary in the{" "}
              <Link href="/dashboard/calls" className="font-semibold text-brand-700 underline">
                dashboard
              </Link>
              .
            </p>
          </div>
        ) : (
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Speak as the caller…"
              aria-label="Caller message"
              className="min-w-0 flex-1"
              maxLength={2000}
            />
            <button type="submit" className="btn-primary !px-4 !py-2 text-sm" disabled={sending}>
              Send
            </button>
            <button
              type="button"
              onClick={() => void endCall()}
              disabled={sending || !conversationId}
              className="btn-secondary !px-4 !py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              End call
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
