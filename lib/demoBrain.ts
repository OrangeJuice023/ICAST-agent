// Rule-based receptionist used when no AI key is configured (demo mode).
// Deterministic: greeting → FAQ matching → lead capture → transfer/message.
// Shares the same knowledge base entries and settings as the AI path.
import type { KbEntry } from "./castTypes";

export interface DemoTurn {
  role: "user" | "assistant";
  content: string;
}

export interface DemoLeadPatch {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  serviceInterest?: string;
  reason?: string;
  requirements?: string;
  callbackTime?: string;
}

export interface DemoResult {
  reply: string;
  events: string[];
  leadPatch?: DemoLeadPatch;
  transferRequested?: boolean;
  endCall?: boolean;
}

const STOPWORDS = new Set(
  "a,an,the,and,or,but,of,for,to,in,on,at,with,from,by,is,are,was,were,do,does,did,can,could,would,should,will,what,when,where,who,how,why,i,you,we,they,he,she,it,my,your,our,me,us,please,thanks,thank,hi,hello,hey,there".split(
    ","
  )
);

const GOODBYE_MARKERS = [
  "goodbye",
  "bye",
  "that's all",
  "thats all",
  "nothing else",
  "no thanks",
  "no, thanks",
];
const TRANSFER_MARKERS = [
  "human",
  "agent",
  "person",
  "someone real",
  "transfer",
  "sales team",
  "sales rep",
  "talk to sales",
  "speak to sales",
  "talk to someone",
  "speak to someone",
  "manager",
  "supervisor",
  "call me back",
  "callback",
];
const SERVICE_KEYWORDS: { match: string[]; label: string }[] = [
  { match: ["executive", "inbox", "email", "calendar", "scheduling", "admin"], label: "Executive Assistant" },
  { match: ["creative", "brand", "design", "website", "marketing", "graphics", "social"], label: "Creative Assistant" },
  { match: ["project", "deadline", "tasks", "coordinate", "manager", "milestone"], label: "Project Manager" },
];

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9@.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function scoreEntry(entry: KbEntry, queryWords: string[]): number {
  const hay = words(`${entry.title} ${entry.content}`);
  const haySet = new Set(hay);
  let score = 0;
  for (const w of queryWords) if (haySet.has(w)) score += 1;
  // Title matches count extra.
  const titleSet = new Set(words(entry.title));
  for (const w of queryWords) if (titleSet.has(w)) score += 2;
  return score;
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/;

export interface DemoBrainInput {
  kb: KbEntry[];
  greeting: string;
  transferNumber: string;
  bookingHint: string;
  history: DemoTurn[];
  message: string;
  knownLead: DemoLeadPatch;
}

export function demoBrainReply(input: DemoBrainInput): DemoResult {
  const { kb, greeting, transferNumber, bookingHint, history, message, knownLead } = input;
  const lower = message.toLowerCase().trim();
  const isFirstTurn = history.length === 0;

  // 1. Greetings on the first turn get the configured greeting.
  if (isFirstTurn && /^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(lower)) {
    return { reply: greeting, events: [] };
  }

  // 2. Goodbyes end the call politely.
  if (GOODBYE_MARKERS.some((m) => lower.includes(m))) {
    return {
      reply: "Thank you for calling CAST. We look forward to helping your business. Goodbye!",
      events: ["call_ended"],
      endCall: true,
    };
  }

  // 3. Extract contact details volunteered by the caller.
  const leadPatch: DemoLeadPatch = {};
  const emailMatch = message.match(EMAIL_RE);
  if (emailMatch && !knownLead.email) leadPatch.email = emailMatch[0];
  const phoneMatch = message.match(PHONE_RE);
  if (phoneMatch && !knownLead.phone) leadPatch.phone = phoneMatch[0].trim();
  for (const svc of SERVICE_KEYWORDS) {
    if (!knownLead.serviceInterest && svc.match.some((k) => lower.includes(k))) {
      leadPatch.serviceInterest = svc.label;
      break;
    }
  }
  if (Object.keys(leadPatch).length > 0) {
    const merged = { ...knownLead, ...leadPatch };
    const next = nextMissingField(merged);
    const ack = ackFor(leadPatch);
    if (!next) {
      return {
        reply: `${ack} I have everything — our sales team will follow up ${merged.callbackTime ?? "shortly"}. Anything else I can help with?`,
        events: ["lead_updated", "lead_captured"],
        leadPatch,
      };
    }
    return {
      reply: `${ack} ${questionFor(next)}`,
      events: ["lead_updated"],
      leadPatch,
    };
  }

  // 4. Transfer / human / callback requests.
  if (TRANSFER_MARKERS.some((m) => lower.includes(m))) {
    if (transferNumber) {
      return {
        reply: "Of course — connecting you to our sales team now. Please hold.",
        events: ["transfer_requested"],
        transferRequested: true,
      };
    }
    const next = nextMissingField(knownLead);
    return {
      reply:
        `Our sales line isn't available right now, so let me take a message for a callback. ` +
        (next ? questionFor(next) : "What should I tell them?"),
      events: ["callback_requested"],
    };
  }

  // 5. FAQ matching against the knowledge base.
  const queryWords = words(message);
  let best: KbEntry | null = null;
  let bestScore = 0;
  for (const entry of kb) {
    if (entry.category === "instruction") continue;
    const score = scoreEntry(entry, queryWords);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best && bestScore >= 2) {
    return {
      reply: `${best.content} ${bookingHint}`.trim(),
      events: ["faq_answered"],
    };
  }

  // 6. Fallback: acknowledge the limit, offer human follow-up.
  if (!knownLead.name) {
    return {
      reply:
        "I don't have that information in our company guide, and I don't want to guess. If you leave your name and number, our sales team will follow up — what's your name?",
      events: [],
    };
  }
  return {
    reply:
      "Thanks — I've noted that for our team. The fastest next step is a free discovery call. Would you like me to note you down for a callback?",
    events: [],
  };
}

type LeadField = "name" | "phone" | "email" | "serviceInterest" | "requirements" | "callbackTime";

function nextMissingField(lead: DemoLeadPatch): LeadField | null {
  if (!lead.name) return "name";
  if (!lead.phone) return "phone";
  if (!lead.serviceInterest) return "serviceInterest";
  if (!lead.requirements) return "requirements";
  if (!lead.callbackTime) return "callbackTime";
  return null;
}

function questionFor(field: LeadField): string {
  switch (field) {
    case "name":
      return "May I have your name?";
    case "phone":
      return "What's the best number to reach you?";
    case "serviceInterest":
      return "Which service are you interested in — Executive Assistant, Creative Assistant, or Project Manager?";
    case "requirements":
      return "Briefly, what work would you like the assistant to take on?";
    case "callbackTime":
      return "When is a good time for our team to call you back?";
    default:
      return "Is there anything else I should note down?";
  }
}

function ackFor(patch: DemoLeadPatch): string {
  const got: string[] = [];
  if (patch.name) got.push(`your name, ${patch.name}`);
  if (patch.phone) got.push("your number");
  if (patch.email) got.push("your email");
  if (patch.serviceInterest) got.push(`interest in our ${patch.serviceInterest}`);
  if (got.length === 0) return "Got it.";
  return `Thanks, I've noted ${got.join(", ")}.`;
}
