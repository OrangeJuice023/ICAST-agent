import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const call = await getStore().getCall(params.id);
  if (!call) return NextResponse.json({ error: "Call not found." }, { status: 404 });
  return NextResponse.json({ call });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  const call = await store.getCall(params.id);
  if (!call) return NextResponse.json({ error: "Call not found." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as {
    followUpDone?: unknown;
    staffNote?: unknown;
  } | null;
  if (!body) return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  if (typeof body.followUpDone === "boolean") {
    await store.setCallFollowUp(params.id, body.followUpDone);
  }
  if (typeof body.staffNote === "string") {
    await store.setCallStaffNote(params.id, body.staffNote.slice(0, 2000));
  }
  return NextResponse.json({ call: await store.getCall(params.id) });
}
