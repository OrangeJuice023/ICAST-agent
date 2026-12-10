"use client";

import { useState } from "react";
import { BOOKING_URL } from "@/components/Logo";

const SERVICES = ["Executive Assistant", "Creative Assistant", "Project Manager"];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    serviceInterest: "",
    requirements: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  function set(field: keyof typeof form) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          serviceInterest: form.serviceInterest || undefined,
          reason: "contact_form",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setError("Couldn't reach the server. Please try again.");
      setStatus("error");
    }
  }

  return (
    <>
      <section className="border-b border-slate-200">
        <div className="container-page max-w-3xl py-14 md:py-20">
          <p className="eyebrow">Contact Us</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
            Let&apos;s talk about what you need
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Tell us about your business and the work you&apos;d like your virtual
            assistant to take on.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_1fr] md:py-16">
        <div>
          <h2 className="font-display text-2xl font-bold">Send us a message</h2>
          <p className="mt-2 text-sm text-slate-600">
            Share your details and the CAST team will respond within one business
            day — or book a call directly.
          </p>
          {status === "done" ? (
            <div className="card mt-6 !border-brand-600/40 !bg-brand-50" role="status">
              <h3 className="font-semibold text-brand-800">Message received.</h3>
              <p className="mt-1 text-sm text-slate-600">
                Thanks {form.name.split(" ")[0] || "there"} — the CAST team will
                respond within one business day. Prefer to talk sooner?{" "}
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand-700 underline-offset-4 hover:underline"
                >
                  Book a free discovery call
                </a>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Full name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={set("name")}
                    className="w-full"
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Company</span>
                  <input
                    type="text"
                    value={form.company}
                    onChange={set("company")}
                    className="w-full"
                    autoComplete="organization"
                  />
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Email *</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    className="w-full"
                    autoComplete="email"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Phone</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={set("phone")}
                    className="w-full"
                    autoComplete="tel"
                  />
                </label>
              </div>
              <p className="-mt-2 text-xs text-slate-500">
                * Email or phone required so the team can reach you.
              </p>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Service of interest</span>
                <select value={form.serviceInterest} onChange={set("serviceInterest")} className="w-full">
                  <option value="">Not sure yet</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">
                  What should your assistant take on?
                </span>
                <textarea
                  value={form.requirements}
                  onChange={set("requirements")}
                  rows={5}
                  className="w-full"
                  placeholder="A few sentences about your business and the work you'd like handled."
                />
              </label>
              {status === "error" && (
                <p className="text-sm font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn-primary" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send Message"}
              </button>
            </form>
          )}
        </div>
        <aside className="space-y-6 md:pt-12">
          <div className="card">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Get in touch
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold">Email</dt>
                <dd>
                  <a href="mailto:sales@castph.com" className="text-brand-700 hover:underline">
                    sales@castph.com
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Phone</dt>
                <dd>
                  <a href="tel:+14084597780" className="text-brand-700 hover:underline">
                    +1 (408) 459-7780 ext. 103
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Office</dt>
                <dd className="text-slate-600">
                  Unit 214-215 Launchpad Commercecenter Bldg., Commerce Ave., Filinvest
                  Corporate City, Alabang, Muntinlupa
                </dd>
              </div>
            </dl>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-6 w-full text-sm"
            >
              Book a Free Discovery Call
            </a>
          </div>
        </aside>
      </section>
    </>
  );
}
