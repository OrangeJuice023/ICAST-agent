"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Floating website chatbot. Uses the same /api/chat receptionist brain and
// knowledge base as the voice agent.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi — I'm the CAST assistant. Ask me about our virtual assistant services, or leave your details and our team will follow up.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    setDraft("");
    setSending(true);
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text }),
      });
      const data = (await res.json()) as {
        reply?: string;
        conversationId?: string;
        events?: string[];
        demo?: boolean;
        error?: string;
      };
      if (data.conversationId) setConversationId(data.conversationId);
      if (data.demo) setDemo(true);
      setMessages([
        ...next,
        {
          role: "assistant",
          content: data.reply ?? data.error ?? "Sorry — something went wrong.",
        },
      ]);
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Sorry — I couldn't reach the server. Please try again." },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3">
      {open && (
        <div
          className="flex h-[480px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-xl"
          role="dialog"
          aria-label="CAST chat assistant"
        >
          <div className="flex items-center justify-between bg-brand-950 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">CAST Assistant</p>
              <p className="text-xs text-slate-300">
                {demo ? "Demo answers — team follows up" : "Typically replies instantly"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded px-2 py-1 text-lg leading-none hover:bg-white/10"
              aria-label="Close chat"
            >
              ×
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-brand-600 text-white"
                    : "bg-slate-100 text-ink"
                }`}
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div className="typing-dots flex gap-1 bg-slate-100 px-3 py-3 rounded-lg w-fit">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <form
            className="flex gap-2 border-t border-slate-200 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about our services…"
              aria-label="Chat message"
              className="min-w-0 flex-1"
              maxLength={2000}
            />
            <button type="submit" className="btn-primary !px-4 !py-2 text-sm" disabled={sending}>
              Send
            </button>
          </form>
          <p className="border-t border-slate-100 px-4 py-2 text-center text-xs text-slate-500">
            Prefer email?{" "}
            <Link href="/contact" className="font-medium text-brand-700 underline">
              Contact the team
            </Link>
          </p>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white shadow-lg transition-colors hover:bg-brand-700"
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
      >
        {open ? "×" : "✉"}
      </button>
    </div>
  );
}
