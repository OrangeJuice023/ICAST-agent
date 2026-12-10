import type { LeadStatus } from "@/lib/castTypes";

export default function StatusPill({ status }: { status: LeadStatus }) {
  const cls =
    status === "new"
      ? "bg-amber-100 text-amber-900"
      : status === "contacted"
        ? "bg-sky-100 text-sky-900"
        : "bg-brand-100 text-brand-800";
  return (
    <span className={`rounded-full px-2 py-0.5 font-semibold ${cls}`}>{status}</span>
  );
}
