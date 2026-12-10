import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { runReceptionistTurn } from "@/lib/receptionist/turn";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/rateLimit";
import { newId } from "@/lib/ids";
import { isAiConfigured } from "@/lib/ai";
import { isDemoMode } from "@/lib/db";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Website chatbot API. Shares the receptionist brain (and knowledge base)
// with the voice agent; conversations persist for the dashboard.
export async function POST(req: NextRequest) {
  // 30 messages/min per IP keeps the chat open without inviting abuse.
  const rl = rateLimit(clientKey(req, "chat"), 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { reply: "You're sending messages very fast — give me a few seconds.", events: [] },
      { status: 429, headers: rateLimitHeaders(30, rl) }
    );
  }
  try {
    const body = await req.json();
    const { conversationId, message } = body as {
      conversationId?: string;
      message?: string;
    };
    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: "message is too long" }, { status: 400 });
    }

    const store = getStore();
    const now = new Date().toISOString();
    const existing = conversationId ? await store.getConversation(conversationId) : undefined;
    const conv = existing ?? {
      id: newId("conv"),
      channel: "chat" as const,
      startedAt: now,
      messages: [],
      leadId: undefined,
    };

    const history = conv.messages.map((m) => ({ role: m.role, content: m.content }));
    const result = await runReceptionistTurn({
      store,
      history,
      message: message.trim(),
      callId: conv.id,
      channel: "web",
    });

    conv.messages.push(
      { role: "user", content: message.trim(), timestamp: now },
      { role: "assistant", content: result.reply, timestamp: now }
    );
    // Link the lead captured during this conversation, if any.
    const leads = await store.listLeads();
    const mine = leads.find((l) => l.callId === conv.id);
    if (mine) conv.leadId = mine.id;
    await store.saveConversation(conv);

    return NextResponse.json({
      reply: result.reply,
      conversationId: conv.id,
      events: result.events,
      demo: isDemoMode() || !isAiConfigured(),
    });
  } catch (err) {
    console.error("chat error", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
