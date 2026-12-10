import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  return NextResponse.json({ calls: await store.listCalls() });
}
