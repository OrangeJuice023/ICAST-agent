// Shared validation for lead-shaped input (contact form, chat capture).
import type { LeadSource, LeadStatus } from "./castTypes";

export interface LeadInput {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  serviceInterest?: string;
  reason?: string;
  requirements?: string;
  callbackTime?: string;
}

const EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const SERVICES = ["Executive Assistant", "Creative Assistant", "Project Manager"];

function clean(v: unknown, max = 500): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  if (!t) return undefined;
  return t.slice(0, max);
}

export function parseLeadInput(
  body: unknown,
  source: LeadSource
): { ok: true; lead: LeadInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body." };
  const b = body as Record<string, unknown>;
  const lead: LeadInput = {
    name: clean(b.name, 120),
    phone: clean(b.phone, 40),
    email: clean(b.email, 160)?.toLowerCase(),
    company: clean(b.company, 160),
    serviceInterest: clean(b.serviceInterest, 80),
    reason: clean(b.reason, 120),
    requirements: clean(b.requirements, 2000),
    callbackTime: clean(b.callbackTime, 120),
  };
  if (!lead.name) return { ok: false, error: "Name is required." };
  if (!lead.phone && !lead.email)
    return { ok: false, error: "A phone number or email address is required." };
  if (lead.email && !EMAIL_RE.test(lead.email))
    return { ok: false, error: "That email address doesn't look valid." };
  if (lead.serviceInterest && !SERVICES.includes(lead.serviceInterest))
    return { ok: false, error: "Unknown service of interest." };
  void source;
  return { ok: true, lead };
}

export function isLeadStatus(v: unknown): v is LeadStatus {
  return v === "new" || v === "contacted" || v === "resolved";
}
