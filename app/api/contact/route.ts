import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { parseLeadInput } from "@/lib/leads";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/rateLimit";
import { newId } from "@/lib/ids";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Public website contact form → creates a lead for the dashboard.
export async function POST(req: NextRequest) {
  const rl = rateLimit(clientKey(req, "contact"), 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many submissions — please wait a moment and try again." },
      { status: 429, headers: rateLimitHeaders(10, rl) }
    );
  }
  try {
    const body = await req.json();
    const parsed = parseLeadInput(body, "web");
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const now = new Date().toISOString();
    const store = getStore();
    const lead = await store.createLead({
      id: newId("lead"),
      source: "web",
      status: "new",
      notes: [],
      createdAt: now,
      updatedAt: now,
      ...parsed.lead,
    });
    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    console.error("contact error", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
