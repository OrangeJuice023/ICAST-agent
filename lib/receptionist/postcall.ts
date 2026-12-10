import { getAIProvider, isAiConfigured } from "../ai";
import type { CallRecord } from "../castTypes";
import type { Store } from "../db/store";
import { newId } from "../ids";

interface Analysis {
  summary: string;
  intent: string;
  resolved: boolean;
  followUpNeeded: boolean;
  lead?: {
    name?: string;
    phone?: string;
    email?: string;
    company?: string;
    serviceInterest?: string;
    requirements?: string;
    callbackTime?: string;
  };
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/;

// Post-call intelligence: summary, intent, follow-up flag, and lead recovery
// for anything the live turn missed. Runs after hangup; must never throw.
export async function analyzeCall(store: Store, call: CallRecord): Promise<void> {
  try {
    const analysis = isAiConfigured()
      ? await aiAnalyze(call)
      : extractiveAnalyze(call);
    call.summary = analysis.summary;
    call.intent = analysis.intent;
    call.resolved = analysis.resolved;
    call.followUpNeeded = analysis.followUpNeeded || call.followUpNeeded;
    await store.upsertCall(call);

    if (analysis.lead) {
      const leads = await store.listLeads();
      const already = leads.some((l) => l.callId === call.id);
      if (!already) {
        const now = new Date().toISOString();
        await store.createLead({
          id: newId("lead"),
          callId: call.id,
          source: call.channel === "phone" ? "voice" : "chat",
          name: analysis.lead.name,
          phone: analysis.lead.phone ?? call.callerPhone,
          email: analysis.lead.email,
          company: analysis.lead.company,
          serviceInterest: analysis.lead.serviceInterest,
          reason: call.intent,
          requirements: analysis.lead.requirements,
          callbackTime: analysis.lead.callbackTime,
          status: "new",
          notes: [],
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  } catch (err) {
    console.error("post-call analysis failed", err);
  }
}

async function aiAnalyze(call: CallRecord): Promise<Analysis> {
  const provider = getAIProvider();
  const transcript = call.transcript
    .map((t) => `${t.role === "caller" ? "Caller" : "Receptionist"}: ${t.text}`)
    .join("\n");
  const raw = await provider.complete(
    `You analyze CAST receptionist calls. Reply with JSON only: {"summary": string (2 sentences), "intent": one of service_inquiry|pricing|general_question|callback|complaint|other, "resolved": boolean, "followUpNeeded": boolean, "lead": {"name?","phone?","email?","company?","serviceInterest?","requirements?","callbackTime?"} or null}. Only include lead fields actually stated by the caller.`,
    `Outcome: ${call.outcome}\nTranscript:\n${transcript}`
  );
  const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Analysis;
  return {
    summary: String(parsed.summary ?? "Call completed."),
    intent: String(parsed.intent ?? "other"),
    resolved: Boolean(parsed.resolved),
    followUpNeeded: Boolean(parsed.followUpNeeded),
    lead: parsed.lead ?? undefined,
  };
}

function extractiveAnalyze(call: CallRecord): Analysis {
  const callerLines = call.transcript.filter((t) => t.role === "caller").map((t) => t.text);
  const joined = callerLines.join(" ").toLowerCase();
  const firstLine = callerLines[0] ?? "No caller speech recorded.";

  let intent = "general_question";
  if (/price|cost|how much|rate|pricing/.test(joined)) intent = "pricing";
  else if (/book|discovery|appointment|schedule|start|sign up|interested/.test(joined)) intent = "service_inquiry";
  else if (/call me back|callback|call back/.test(joined)) intent = "callback";
  else if (/complain|angry|terrible|awful|manager|refund/.test(joined)) intent = "complaint";

  let serviceInterest: string | undefined;
  if (/executive|inbox|calendar|email/.test(joined)) serviceInterest = "Executive Assistant";
  else if (/creative|brand|design|website|marketing/.test(joined)) serviceInterest = "Creative Assistant";
  else if (/project|deadline|tasks|coordinat/.test(joined)) serviceInterest = "Project Manager";

  const email = joined.match(EMAIL_RE)?.[0];
  const phone = joined.match(PHONE_RE)?.[0]?.trim();

  const needsFollowUp =
    call.outcome === "callback_requested" ||
    call.outcome === "transferred" ||
    intent === "complaint" ||
    intent === "pricing";

  const summary =
    callerLines.length > 0
      ? `Caller said: "${firstLine.slice(0, 160)}". Outcome: ${call.outcome.replace(/_/g, " ")}.`
      : "No caller speech was captured on this call.";

  const lead =
    email || phone || serviceInterest
      ? { email, phone, serviceInterest, requirements: firstLine.slice(0, 300) }
      : undefined;

  return {
    summary,
    intent,
    resolved: call.outcome === "faq_answered" || call.outcome === "lead_captured",
    followUpNeeded: needsFollowUp,
    lead,
  };
}
