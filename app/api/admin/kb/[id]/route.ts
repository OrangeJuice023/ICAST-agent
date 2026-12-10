import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";
import type { KbCategory } from "@/lib/castTypes";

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

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  const existing = await store.getKbEntry(params.id);
  if (!existing) return NextResponse.json({ error: "Entry not found." }, { status: 404 });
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
  const entry = await store.updateKbEntry({
    id: params.id,
    category: body.category as KbCategory,
    title: body.title.trim().slice(0, 200),
    content: body.content.trim().slice(0, 8000),
    updatedAt: new Date().toISOString(),
  });
  return NextResponse.json({ entry });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const store = getStore();
  const existing = await store.getKbEntry(params.id);
  if (!existing) return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  await store.deleteKbEntry(params.id);
  return NextResponse.json({ ok: true });
}
