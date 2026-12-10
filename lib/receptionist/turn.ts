import { getAIProvider, isAiConfigured } from "../ai";
import type { AiChatMessage } from "../ai/types";
import type { Lead } from "../castTypes";
import type { Store } from "../db/store";
import { demoBrainReply, type DemoLeadPatch } from "../demoBrain";
import { newId } from "../ids";
import { buildSystemPrompt } from "./prompt";
import {
  executeReceptionistTool,
  receptionistTools,
  type ToolContext,
} from "./tools";

const MAX_TOOL_ITERATIONS = 4;
const MAX_HISTORY_TURNS = 20;

export interface TurnInput {
  store: Store;
  history: AiChatMessage[];
  message: string;
  callerPhone?: string;
  callId?: string;
  channel: "phone" | "web";
}

export interface TurnResult {
  reply: string;
  events: string[];
  transferRequested: boolean;
  transferNumber?: string;
  endCall: boolean;
}

async function findLeadForCall(store: Store, callId?: string): Promise<Lead | undefined> {
  if (!callId) return undefined;
  return (await store.listLeads()).find((l) => l.callId === callId);
}

function toDemoPatch(lead?: Lead): DemoLeadPatch {
  if (!lead) return {};
  return {
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    company: lead.company,
    serviceInterest: lead.serviceInterest,
    reason: lead.reason,
    requirements: lead.requirements,
    callbackTime: lead.callbackTime,
  };
}

// Runs one receptionist turn over the shared path used by voice and chat.
export async function runReceptionistTurn(input: TurnInput): Promise<TurnResult> {
  const { store, channel } = input;
  const kb = await store.listKbEntries();
  const greeting =
    (await store.getSetting("greeting")) ??
    "Thank you for calling CAST. How can I help you today?";
  const transferNumber = (await store.getSetting("transferNumber")) ?? "";
  const bookingUrl = (await store.getSetting("bookingUrl")) ?? "";

  // ---- Demo path: no AI key configured ----
  if (!isAiConfigured()) {
    const existing = await findLeadForCall(store, input.callId);
    const demo = demoBrainReply({
      kb,
      greeting,
      transferNumber,
      bookingHint:
        channel === "web" && bookingUrl
          ? `You can also book a free discovery call here: ${bookingUrl}`
          : "Would you like me to book you a free discovery call or note you down for a callback?",
      history: input.history,
      message: input.message,
      knownLead: toDemoPatch(existing),
    });
    if (demo.leadPatch && Object.keys(demo.leadPatch).length > 0) {
      await applyLeadPatch(store, existing, demo.leadPatch, input);
    }
    return {
      reply: demo.reply,
      events: demo.events,
      transferRequested: Boolean(demo.transferRequested && transferNumber),
      transferNumber: transferNumber || undefined,
      endCall: Boolean(demo.endCall),
    };
  }

  // ---- AI path ----
  const system = buildSystemPrompt(kb, { greeting, transferNumber, bookingUrl });
  const windowed = input.history.slice(-MAX_HISTORY_TURNS);
  const provider = getAIProvider();
  const events: string[] = [];
  let transferNumberOut: string | undefined;

  const toolCtx: ToolContext = {
    store,
    callId: input.callId,
    callerPhone: input.callerPhone,
    channel,
    transferNumber,
  };

  const roundTrips: { toolCall: { id: string; name: string; input: Record<string, unknown> }; result: string }[] = [];
  let reply = "";
  for (let i = 0; i < MAX_TOOL_ITERATIONS; i++) {
    let result;
    try {
      result = await provider.chat(system, windowed, receptionistTools, roundTrips);
    } catch (err) {
      console.error("receptionist turn failed", err);
      return {
        reply:
          "I'm sorry — I'm having trouble on my end right now. Please hold while I connect you to our team.",
        events: transferNumber ? ["transfer_requested"] : ["callback_requested"],
        transferRequested: Boolean(transferNumber),
        transferNumber: transferNumber || undefined,
        endCall: false,
      };
    }
    if (result.text) reply = result.text;
    if (result.toolCalls.length === 0) break;
    for (const call of result.toolCalls) {
      const outcome = await executeReceptionistTool(ctxSafe(toolCtx), call.name, call.input);
      if (outcome.event) events.push(outcome.event);
      if (outcome.event === "transfer_requested" && outcome.transferNumber) {
        transferNumberOut = outcome.transferNumber;
      }
      roundTrips.push({ toolCall: call, result: outcome.result });
    }
    // If the model requested a transfer, stop looping and let the route dial.
    if (transferNumberOut) break;
  }

  if (events.length === 0) events.push("faq_answered");
  return {
    reply: reply || "How else can I help you?",
    events,
    transferRequested: Boolean(transferNumberOut),
    transferNumber: transferNumberOut,
    endCall: false,
  };
}

function ctxSafe(ctx: ToolContext): ToolContext {
  return ctx;
}

async function applyLeadPatch(
  store: Store,
  existing: Lead | undefined,
  patch: DemoLeadPatch,
  input: TurnInput
) {
  const now = new Date().toISOString();
  if (existing) {
    await store.updateLead(existing.id, {
      name: patch.name ?? existing.name,
      phone: patch.phone ?? existing.phone ?? input.callerPhone,
      email: patch.email ?? existing.email,
      company: patch.company ?? existing.company,
      serviceInterest: patch.serviceInterest ?? existing.serviceInterest,
      reason: patch.reason ?? existing.reason,
      requirements: patch.requirements ?? existing.requirements,
      callbackTime: patch.callbackTime ?? existing.callbackTime,
    });
    return;
  }
  await store.createLead({
    id: newId("lead"),
    callId: input.callId,
    source: input.channel === "phone" ? "voice" : "chat",
    name: patch.name,
    phone: patch.phone ?? input.callerPhone,
    email: patch.email,
    company: patch.company ?? undefined,
    serviceInterest: patch.serviceInterest,
    reason: patch.reason,
    requirements: patch.requirements,
    callbackTime: patch.callbackTime,
    status: "new",
    notes: [],
    createdAt: now,
    updatedAt: now,
  });
}
