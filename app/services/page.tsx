import Link from "next/link";
import Reveal from "@/components/Reveal";
import { BOOKING_URL } from "@/components/Logo";

export const metadata = {
  title: "Services — Virtual Executive, Creative & Project Assistants",
  description:
    "Dedicated managed virtual assistants: Executive Assistant, Creative Assistant, and Project Manager — trained and managed by CAST.",
};

const ROLES = [
  {
    id: "executive",
    name: "Executive Assistant",
    tag: "The one who keeps your day-to-day running.",
    intro:
      "Your executive assistant learns how you work, then takes over your calendar, inbox, and follow-ups — so your day runs the way you planned it and your hours go to decisions.",
    points: [
      ["Calendar & scheduling", "Stay organized, resolve conflicts, and protect your time across time zones."],
      ["Email & inbox", "Filter what matters, organize the rest, and make sure critical mail gets answered."],
      ["Lead & client follow-ups", "Keep conversations moving so no opportunity goes unanswered."],
      ["Admin & documentation", "Records, documents, and updates maintained without you chasing them."],
      ["AI-drafted replies", "Drafts prepared with AI and reviewed before anything goes out."],
    ],
    ideal: "Leaders who still handle their own admin and want someone dependable to manage it.",
  },
  {
    id: "creative",
    name: "Creative Assistant",
    tag: "The creative eye behind your business.",
    intro:
      "Your creative assistant keeps your brand consistent and your online presence current — so your business looks as good as the work you do, even in your busiest weeks.",
    points: [
      ["Branding", "Keep your visual identity consistent everywhere, and evolve guidelines as you grow."],
      ["Marketing materials", "Sales collateral, pitch decks, and social graphics, ready to use."],
      ["Website", "Maintain layout, publish updates, and keep the site true to what you offer."],
      ["Content", "Ongoing design requests and digital assets, prioritized with you."],
    ],
    ideal: "Leaders whose brand, website, and content need regular attention they can't personally give.",
  },
  {
    id: "project",
    name: "Project Manager",
    tag: "The steady hand that keeps every project moving.",
    intro:
      "From the first task to the final deliverable, your project manager keeps team, tools, and deadlines working together — without you pushing it.",
    points: [
      ["Tasks & deadlines", "Timelines monitored, backlogs organized, milestones met on schedule."],
      ["Coordination", "Clear communication across people, systems, and tools — across time zones."],
      ["Check-ins & updates", "Regular status reviews that surface bottlenecks early, without crowding your calendar."],
      ["Follow-through", "Every moving part in view until the work is finished."],
    ],
    ideal: "Leaders whose progress depends on follow-through they don't have time to drive.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-slate-200">
        <div className="container-page max-w-3xl py-14 md:py-20">
          <p className="eyebrow">Services</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
            The right assistant for the work you keep doing yourself
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Filipino virtual assistant services for leaders in the US and Canada —
            dedicated to your business and managed by CAST.
          </p>
          <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="btn-primary mt-8">
            Book a Free Discovery Call
          </a>
        </div>
      </section>

      {ROLES.map((role, i) => (
        <section
          key={role.id}
          id={role.id}
          className={`scroll-mt-20 border-b border-slate-200 ${i % 2 === 1 ? "bg-white" : ""}`}
        >
          <div className="container-page grid gap-8 py-14 md:grid-cols-[1fr_1.3fr] md:py-16">
            <Reveal>
              <p className="eyebrow">0{i + 1}</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                {role.name}
              </h2>
              <p className="mt-2 font-medium text-brand-700">{role.tag}</p>
              <p className="mt-4 leading-relaxed text-slate-600">{role.intro}</p>
              <p className="mt-4 text-sm text-slate-600">
                <strong className="text-ink">Ideal for:</strong> {role.ideal}
              </p>
            </Reveal>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                What they handle
              </h3>
              <dl className="mt-4 space-y-5">
                {role.points.map(([t, d]) => (
                  <Reveal key={t}>
                    <dt className="font-semibold">{t}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600">{d}</dd>
                  </Reveal>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ))}

      <section className="container-page py-14 md:py-16">
        <Reveal className="card !border-brand-600/30 !bg-brand-50 px-8 py-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                Start with the one you need most
              </h2>
              <p className="mt-2 text-slate-600">
                Talk through your workload on a free discovery call — or{" "}
                <Link href="/contact" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
                  send us a message
                </Link>
                .
              </p>
            </div>
            <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="btn-primary">
              Book a Free Discovery Call
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
