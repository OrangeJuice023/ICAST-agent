import Link from "next/link";
import Reveal from "@/components/Reveal";
import FaqAccordion from "@/components/FaqAccordion";
import { BOOKING_URL } from "@/components/Logo";

export const metadata = {
  title: "CAST — Delegation Without the Extra Work",
  description:
    "Managed virtual assistants based in the Philippines, for leaders in the US and Canada. We train them, manage them, and stand behind the work.",
};

const FAQS = [
  {
    question: "What does “managed” mean?",
    answer:
      "Your assistant is dedicated to your business, and CAST handles the managing: we train assistants, manage them day to day, and stand behind the work — so support is dependable from day one.",
  },
  {
    question: "Who is CAST for?",
    answer:
      "Business owners, directors, and executives in the US and Canada who want to hand off day-to-day work — inbox and calendar, brand and website, or projects — to someone dependable.",
  },
  {
    question: "Where are assistants based?",
    answer:
      "Assistants are Filipino professionals based in the Philippines, working with leaders across the US and Canada, including coordination across time zones.",
  },
  {
    question: "How do we start?",
    answer:
      "Book a free discovery call, take the free 5-minute Leader's Time Audit, or send a message through the contact form — the team responds within one business day.",
  },
  {
    question: "How much does it cost?",
    answer:
      "Pricing is matched to the role and workload on your free discovery call, so the recommendation fits what you actually need to hand off.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero — asymmetric editorial */}
      <section className="border-b border-slate-200">
        <div className="container-page grid gap-10 py-16 md:grid-cols-[1.5fr_1fr] md:py-24">
          <Reveal>
            <p className="eyebrow">Managed virtual assistants · Philippines → US & Canada</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              Delegation without the extra work.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Your dedicated assistant takes over the day-to-day — inbox and calendar,
              brand and website, or projects. CAST trains them, manages them, and
              stands behind the work.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="btn-primary">
                Book a Free Discovery Call
              </a>
              <Link href="/services" className="btn-secondary">
                Explore Services
              </Link>
            </div>
          </Reveal>
          <Reveal className="md:pt-16">
            <aside className="card">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                What leaders hand off first
              </h2>
              <ul className="mt-4 space-y-4">
                <li>
                  <Link href="/services#executive" className="group block">
                    <span className="font-semibold text-ink group-hover:text-brand-700">
                      Inbox & calendar →
                    </span>
                    <span className="block text-sm text-slate-600">
                      Executive Assistant keeps the day-to-day running.
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/services#creative" className="group block">
                    <span className="font-semibold text-ink group-hover:text-brand-700">
                      Brand & website →
                    </span>
                    <span className="block text-sm text-slate-600">
                      Creative Assistant keeps you looking current.
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/services#project" className="group block">
                    <span className="font-semibold text-ink group-hover:text-brand-700">
                      Projects →
                    </span>
                    <span className="block text-sm text-slate-600">
                      Project Manager keeps everything moving.
                    </span>
                  </Link>
                </li>
              </ul>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-16 md:py-20">
        <Reveal>
          <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
            From overloaded to organized in three steps
          </h2>
        </Reveal>
        <div className="mt-10 space-y-0">
          {[
            {
              n: "01",
              t: "Start with a conversation",
              d: "Book a free discovery call — or take the 5-minute Leader's Time Audit to see exactly where your hours go and what a managed assistant could take over.",
            },
            {
              n: "02",
              t: "Get your dedicated match",
              d: "CAST pairs you with an assistant who fits how you work — executive, creative, or project support — dedicated to your business.",
            },
            {
              n: "03",
              t: "Stay focused while we manage",
              d: "Your assistant is ready from day one. CAST handles the managing, so your day-to-day gets more organized while you grow the business.",
            },
          ].map((s) => (
            <Reveal key={s.n} className="grid gap-2 border-t border-slate-200 py-8 md:grid-cols-[80px_1fr_1.4fr] md:gap-6">
              <span className="font-display text-2xl font-bold text-brand-600">{s.n}</span>
              <h3 className="text-xl font-semibold">{s.t}</h3>
              <p className="leading-relaxed text-slate-600">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Services preview — alternating editorial rows */}
      <section className="border-y border-slate-200 bg-white">
        <div className="container-page py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">Services</p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
              One assistant for the work you keep doing yourself
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Each assistant covers a different part of your work. Start with the one
              you need most.
            </p>
          </Reveal>
          <div className="mt-10 space-y-12">
            <Reveal className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-display text-2xl font-bold">Executive Assistant</h3>
                <p className="mt-2 font-medium text-brand-700">
                  The one who keeps your day-to-day running.
                </p>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Calendar, inbox, follow-ups, admin and documentation — handled the
                  way you like to work, with AI-drafted replies reviewed before
                  anything goes out.
                </p>
                <Link href="/services#executive" className="mt-4 inline-block font-semibold text-brand-700 underline-offset-4 hover:underline">
                  What an EA handles →
                </Link>
              </div>
              <div className="md:pl-10 md:pt-14">
                <h3 className="font-display text-2xl font-bold">Creative Assistant</h3>
                <p className="mt-2 font-medium text-brand-700">
                  The creative eye behind your business.
                </p>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Branding, marketing materials, website updates — your business keeps
                  looking as good as the work you do, even in your busiest weeks.
                </p>
                <Link href="/services#creative" className="mt-4 inline-block font-semibold text-brand-700 underline-offset-4 hover:underline">
                  What a CA handles →
                </Link>
              </div>
            </Reveal>
            <Reveal className="max-w-2xl">
              <h3 className="font-display text-2xl font-bold">Project Manager</h3>
              <p className="mt-2 font-medium text-brand-700">
                The steady hand that keeps every project moving.
              </p>
              <p className="mt-3 leading-relaxed text-slate-600">
                Tasks, deadlines, check-ins and coordination across people, tools,
                and time zones — from first task to final deliverable.
              </p>
              <Link href="/services#project" className="mt-4 inline-block font-semibold text-brand-700 underline-offset-4 hover:underline">
                What a PM handles →
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why CAST */}
      <section className="bg-brand-950 text-white">
        <div className="container-page grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-20">
          <Reveal>
            <p className="eyebrow !text-brand-300">Why CAST</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">
              Partnership, not task lists
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
              CAST aims to make lasting partnership the benchmark for virtual
              support — dependable help as a permanent part of how great businesses
              are led, delivered by Filipino professionals trusted to thrive on the
              global stage.
            </p>
            <Link href="/about" className="btn-secondary mt-8 !border-white/20 !bg-transparent !text-white hover:!border-white">
              More About CAST
            </Link>
          </Reveal>
          <div className="space-y-6 md:pt-14">
            {[
              ["Trained", "Assistants learn your tools, routines, and how you communicate."],
              ["Managed", "CAST handles day-to-day management — you don't supervise, you delegate."],
              ["Stood behind", "We stand behind each pairing, so the work gets handled."],
            ].map(([t, d]) => (
              <Reveal key={t}>
                <h3 className="text-lg font-semibold text-white">{t}</h3>
                <p className="mt-1 text-slate-300">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Client proof — real testimonials from castph.com */}
      <section className="container-page py-16 md:py-20">
        <Reveal>
          <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
            Organized support since day one
          </h2>
          <p className="mt-3 text-slate-600">What CAST clients say, in their own words.</p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Reveal>
            <figure className="card h-full">
              <blockquote className="leading-relaxed text-slate-700">
                “I have had the privilege to work with the CAST team for over two
                years. Not only do I have an amazing executive assistant through
                CAST who provides excellent operational coordination for me and my
                team, but I have also worked with the CAST team on a number of
                individual projects. In each instance, I have found them to be
                flexible and professional, and their work is high quality.”
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold">
                Dave <span className="font-normal text-slate-500">— International Ministry</span>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal>
            <figure className="card h-full">
              <blockquote className="leading-relaxed text-slate-700">
                “What impressed me most was how prepared CAST was from day one. The
                systems, structure, onboarding process, and handover were already in
                place. Instead of spending time figuring things out, we were able
                to focus on moving work forward quickly and confidently.”
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold">
                Kevin <span className="font-normal text-slate-500">— Real Estate Investing & Construction</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-white">
        <div className="container-page grid gap-8 py-16 md:grid-cols-[1fr_1.6fr] md:py-20">
          <Reveal>
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Questions, answered
            </h2>
            <p className="mt-3 text-slate-600">
              Still curious? Send a message — the team responds within one business
              day.
            </p>
            <Link href="/contact" className="btn-secondary mt-6">
              Contact Us
            </Link>
          </Reveal>
          <Reveal>
            <FaqAccordion items={FAQS} />
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page py-16 md:py-20">
        <Reveal className="card !border-brand-600/30 !bg-brand-50 px-8 py-10 md:px-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight">
                Not sure what to hand off first?
              </h2>
              <p className="mt-2 max-w-xl text-slate-600">
                Take the free 5-minute Leader&apos;s Time Audit, or talk it through on
                a free discovery call.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="btn-primary">
                Book a Free Discovery Call
              </a>
              <Link href="/contact" className="btn-secondary">
                Send a Message
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
