import { NextRequest, NextResponse } from "next/server";
import { checkPassword, createSession, sessionCookieName } from "@/lib/auth";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/rateLimit";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = rateLimit(clientKey(req, "admin-login"), 10, 600_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts — try again later." },
      { status: 429, headers: rateLimitHeaders(10, rl) }
    );
  }
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Admin password is not configured." },
      { status: 503 }
    );
  }
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  if (!body || typeof body.password !== "string" || !checkPassword(body.password)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  const session = await createSession();
  if (!session) {
    return NextResponse.json(
      { error: "Session secret is not configured." },
      { status: 503 }
    );
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieName(), session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieName(), "", { path: "/", maxAge: 0 });
  return res;
}
