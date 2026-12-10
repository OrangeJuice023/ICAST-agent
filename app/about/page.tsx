import Link from "next/link";
import Reveal from "@/components/Reveal";
import { BOOKING_URL } from "@/components/Logo";

export const metadata = {
  title: "About Us — Work Handled by a Team Built by Leaders",
  description:
    "Collab Asia Solutions & Technologies (CAST): backing leaders and building careers through managed virtual support.",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-slate-200">
        <div className="container-page max-w-3xl py-14 md:py-20">
          <p className="eyebrow">About Us</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
            Your work, handled by a team built by business leaders
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Collab Asia Solutions &amp; Technologies (CAST) matches business owners,
            directors, and executives in the US and Canada with a dedicated virtual
            assistant — so time goes to running the business.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-14 md:grid-cols-2 md:py-16">
        <Reveal>
          <p className="eyebrow">Our vision</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
            The new standard in virtual support
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            We aim to make lasting partnership, not task lists, the benchmark for
            virtual support. We want dependable support to be a permanent part of
            how great businesses are led — and Filipino professionals to be
            recognized for their excellence and trusted to thrive on the global
            stage.
          </p>
        </Reveal>
        <Reveal>
          <p className="eyebrow">Our mission</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
            Backing leaders and building careers
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            To pair growth-minded leaders in the US and Canada with skilled
            Filipino professionals, and to stand behind each pairing — so the work
            is handled and leaders are free to lead.
          </p>
        </Reveal>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="container-page grid gap-8 py-14 md:grid-cols-[1fr_1.4fr] md:py-16">
          <Reveal>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Who we serve
            </h2>
          </Reveal>
          <div className="space-y-6">
            <Reveal>
              <h3 className="text-lg font-semibold">Leaders in the US and Canada</h3>
              <p className="mt-1 leading-relaxed text-slate-600">
                Business owners, directors, and executives whose days are pulled
                away from clients and growth by inbox, admin, brand upkeep, and
                project chasing.
              </p>
            </Reveal>
            <Reveal>
              <h3 className="text-lg font-semibold">Professionals in the Philippines</h3>
              <p className="mt-1 leading-relaxed text-slate-600">
                Skilled Filipino assistants — trained by CAST, managed day to day,
                and dedicated to one business at a time.
              </p>
            </Reveal>
            <Reveal>
              <h3 className="text-lg font-semibold">The pairing, stood behind</h3>
              <p className="mt-1 leading-relaxed text-slate-600">
                CAST doesn&apos;t hand over a contractor and disappear. We manage
                the relationship and the work, from day one.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-16">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Meet your future assistant
            </h2>
            <p className="mt-2 text-slate-600">
              Start with a free discovery call — or explore the{" "}
              <Link href="/services" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
                three roles
              </Link>
              .
            </p>
          </div>
          <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="btn-primary">
            Book a Free Discovery Call
          </a>
        </Reveal>
      </section>
    </>
  );
}
