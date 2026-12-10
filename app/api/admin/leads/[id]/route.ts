import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";
import { isLeadStatus } from "@/lib/leads";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const lead = await getStore().getLead(params.id);
  if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  return NextResponse.json({ lead });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  const lead = await store.getLead(params.id);
  if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as {
    status?: unknown;
    note?: unknown;
  } | null;
  if (!body) return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  if (body.status !== undefined) {
    if (!isLeadStatus(body.status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    await store.setLeadStatus(params.id, body.status);
  }
  if (typeof body.note === "string" && body.note.trim()) {
    await store.addLeadNote(params.id, body.note.trim().slice(0, 2000));
  }
  return NextResponse.json({ lead: await store.getLead(params.id) });
}
