import { NextRequest, NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/auth";

// Session-cookie auth for the dashboard + admin APIs. When ADMIN_PASSWORD is
// unset (local dev), everything stays open.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public entry points.
  if (pathname === "/dashboard/login" || pathname === "/api/admin/login") {
    return NextResponse.next();
  }

  const isAdminRoute =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/api/admin/") ||
    pathname === "/api/contact";
  // /api/contact is intentionally public (website form) — listed here only
  // so the matcher below doesn't need updating; it always passes.
  if (pathname === "/api/contact") return NextResponse.next();
  if (!isAdminRoute) return NextResponse.next();

  if (await requestIsAdmin(req)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const login = req.nextUrl.clone();
  login.pathname = "/dashboard/login";
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/admin/:path*", "/api/contact"],
};
