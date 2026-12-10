import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";
import type { KbCategory } from "@/lib/castTypes";
import { newId } from "@/lib/ids";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const CATEGORIES: KbCategory[] = [
  "company",
  "service",
  "faq",
  "process",
  "policy",
  "instruction",
];

export async function GET(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ entries: await getStore().listKbEntries() });
}

export async function POST(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as {
    category?: unknown;
    title?: unknown;
    content?: unknown;
  } | null;
  if (
    !body ||
    !CATEGORIES.includes(body.category as KbCategory) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.content !== "string" ||
    !body.content.trim()
  ) {
    return NextResponse.json(
      { error: "category, title, and content are required." },
      { status: 400 }
    );
  }
  const entry = await getStore().createKbEntry({
    id: newId("kb"),
    category: body.category as KbCategory,
    title: body.title.trim().slice(0, 200),
    content: body.content.trim().slice(0, 8000),
    updatedAt: new Date().toISOString(),
  });
  return NextResponse.json({ entry }, { status: 201 });
}
