import Link from "next/link";

export const BOOKING_URL =
  "https://castph.zohobookings.com/5018798000000038045/#/5018798000000038045";

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      href="/"
      className={`font-display text-2xl font-bold tracking-tight ${
        dark ? "text-white" : "text-ink"
      }`}
      aria-label="CAST home"
    >
      CAST
      <span className="text-brand-500">.</span>
    </Link>
  );
}
