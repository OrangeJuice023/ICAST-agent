import { NextRequest, NextResponse } from "next/server";
import { getStore, isDemoMode } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  const [calls, leads, conversations] = await Promise.all([
    store.listCalls(),
    store.listLeads(),
    store.listConversations(),
  ]);
  const recent = [
    ...calls.map((c) => ({
      type: "call" as const,
      id: c.id,
      at: c.startedAt,
      label: `${c.callerPhone} — ${c.outcome.replace(/_/g, " ")}`,
    })),
    ...leads.map((l) => ({
      type: "lead" as const,
      id: l.id,
      at: l.createdAt,
      label: `${l.name ?? "Unknown"} — ${l.serviceInterest ?? l.reason ?? l.source}`,
    })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 8);

  return NextResponse.json({
    demoMode: isDemoMode(),
    totals: {
      calls: calls.length,
      websiteInquiries:
        conversations.length + leads.filter((l) => l.source !== "voice").length,
      newLeads: leads.filter((l) => l.status === "new").length,
      followUps: calls.filter((c) => c.followUpNeeded && !c.followUpDone).length,
    },
    recent,
  });
}
