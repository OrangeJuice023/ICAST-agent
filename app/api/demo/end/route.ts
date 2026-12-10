import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { analyzeCall } from "@/lib/receptionist/postcall";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/rateLimit";
import type { TranscriptTurn } from "@/lib/castTypes";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Ends a simulated call: converts a simulator conversation into a call record
// (clearly labeled simulated) and runs post-call analysis on it.
export async function POST(req: NextRequest) {
  const rl = rateLimit(clientKey(req, "demo-end"), 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests — wait a moment and try again." },
      { status: 429, headers: rateLimitHeaders(10, rl) }
    );
  }
  const body = (await req.json().catch(() => null)) as {
    conversationId?: unknown;
  } | null;
  if (!body || typeof body.conversationId !== "string") {
    return NextResponse.json({ error: "conversationId is required." }, { status: 400 });
  }
  const store = getStore();
  const conv = await store.getConversation(body.conversationId);
  if (!conv) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }
  const existing = await store.getCall(conv.id);
  if (existing) {
    return NextResponse.json({ ok: true, callId: existing.id, duplicate: true });
  }
  const transcript: TranscriptTurn[] = conv.messages.map((m) => ({
    role: m.role === "user" ? "caller" : "agent",
    text: m.content,
    timestamp: m.timestamp,
  }));
  const leads = await store.listLeads();
  const mine = leads.find((l) => l.callId === conv.id);
  const now = new Date().toISOString();
  const call = await store.upsertCall({
    id: conv.id,
    callerPhone: mine?.phone ?? "simulator",
    callerName: mine?.name,
    channel: "web",
    startedAt: conv.startedAt,
    endedAt: now,
    outcome: mine ? "lead_captured" : "faq_answered",
    transcript,
    createdAt: now,
  });
  await analyzeCall(store, call);
  const saved = await store.getCall(call.id);
  if (saved) {
    saved.summary = `[Simulated call — no real phone call was placed] ${saved.summary ?? ""}`;
    await store.upsertCall(saved);
  }
  return NextResponse.json({ ok: true, callId: call.id });
}
