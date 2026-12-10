import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { requestIsAdmin } from "@/lib/auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Allowlist: only known receptionist settings are editable.
const EDITABLE_KEYS = [
  "companyName",
  "contactEmail",
  "contactPhone",
  "address",
  "operatingHours",
  "transferNumber",
  "greeting",
  "bookingUrl",
];

export async function GET(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ settings: await getStore().listSettings() });
}

export async function PUT(req: NextRequest) {
  if (!(await requestIsAdmin(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as {
    key?: unknown;
    value?: unknown;
  } | null;
  if (!body || typeof body.key !== "string" || typeof body.value !== "string") {
    return NextResponse.json(
      { error: "key and value are required." },
      { status: 400 }
    );
  }
  if (!EDITABLE_KEYS.includes(body.key)) {
    return NextResponse.json({ error: "Unknown setting." }, { status: 400 });
  }
  if (body.key === "transferNumber" && body.value && !/^\+?[0-9\s().-]{7,25}$/.test(body.value)) {
    return NextResponse.json(
      { error: "Transfer number must be a valid phone number." },
      { status: 400 }
    );
  }
  const store = getStore();
  await store.setSetting(body.key, body.value.slice(0, 2000));
  return NextResponse.json({ settings: await store.listSettings() });
}
