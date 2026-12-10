"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/calls", label: "Calls" },
  { href: "/dashboard/leads", label: "Leads" },
  { href: "/dashboard/knowledge", label: "Knowledge Base" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [demoMode, setDemoMode] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { demoMode?: boolean } | null) => {
        if (d) setDemoMode(Boolean(d.demoMode));
      })
      .catch(() => {});
  }, [pathname]);

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => {});
    router.push("/dashboard/login");
  }

  if (pathname === "/dashboard/login") return <>{children}</>;

  return (
    <div className="min-h-screen bg-paper">
      <div className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/dashboard" className="font-display text-xl font-bold">
            CAST<span className="text-brand-500">.</span>{" "}
            <span className="font-sans text-sm font-medium text-slate-500">Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-medium text-slate-600 hover:text-ink">
              View site
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:border-slate-400"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
      {demoMode && (
        <div className="border-b border-amber-300 bg-amber-50">
          <p className="container-page py-2 text-sm font-medium text-amber-900">
            Demo mode — no database connected. Showing sample data; changes reset on
            restart. Set <code>DATABASE_URL</code> for persistence.
          </p>
        </div>
      )}
      <div className="container-page grid gap-8 py-8 md:grid-cols-[220px_1fr]">
        <nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto md:flex-col">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main>{children}</main>
      </div>
    </div>
  );
}
