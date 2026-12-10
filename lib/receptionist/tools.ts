import type { AiToolDef } from "../ai/types";
import type { Lead } from "../castTypes";
import type { Store } from "../db/store";
import { newId } from "../ids";

export interface ToolContext {
  store: Store;
  callId?: string;
  callerPhone?: string;
  channel: "phone" | "web";
  transferNumber: string;
}

export interface ToolOutcome {
  result: string;
  event?: "lead_captured" | "transfer_requested" | "callback_requested";
  transferNumber?: string;
}

// Tool definitions passed to the model. Descriptions prescribe WHEN to call
// each tool so triggering stays reliable.
export const receptionistTools: AiToolDef[] = [
  {
    name: "capture_lead",
    description:
      "Save or update the caller's lead record. Call as soon as you have a name plus any contact detail, and again whenever more details arrive. Never invent field values — only pass what the caller actually said.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        phone: { type: "string" },
        email: { type: "string" },
        company: { type: "string" },
        service_interest: {
          type: "string",
          description: "Executive Assistant, Creative Assistant, or Project Manager",
        },
        reason: { type: "string", description: "Why they called, in a few words" },
        requirements: { type: "string", description: "Brief description of their needs" },
        callback_time: { type: "string", description: "Preferred callback time, if given" },
      },
    },
  },
  {
    name: "request_transfer",
    description:
      "Transfer the call to a human sales representative. Call when the caller asks for a human, is upset, or needs something beyond the knowledge base (complex needs, complaints, negotiations).",
    inputSchema: {
      type: "object",
      properties: {
        reason: { type: "string", description: "Why the transfer is needed" },
      },
    },
  },
  {
    name: "take_message",
    description:
      "Take a callback message when transfer is unavailable or the caller prefers a callback. Always confirm name, number, and callback time with the caller first.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        phone: { type: "string" },
        message: { type: "string", description: "What the callback is about" },
        callback_time: { type: "string" },
      },
      required: ["message"],
    },
  },
];

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

async function findLeadForCall(store: Store, callId?: string): Promise<Lead | undefined> {
  if (!callId) return undefined;
  const leads = await store.listLeads();
  return leads.find((l) => l.callId === callId);
}

export async function executeReceptionistTool(
  ctx: ToolContext,
  name: string,
  input: Record<string, unknown>
): Promise<ToolOutcome> {
  if (name === "capture_lead") {
    const existing = await findLeadForCall(ctx.store, ctx.callId);
    const now = new Date().toISOString();
    if (existing) {
      const patch = {
        name: str(input.name) ?? existing.name,
        phone: str(input.phone) ?? existing.phone ?? ctx.callerPhone,
        email: str(input.email) ?? existing.email,
        company: str(input.company) ?? existing.company,
        serviceInterest: str(input.service_interest) ?? existing.serviceInterest,
        reason: str(input.reason) ?? existing.reason,
        requirements: str(input.requirements) ?? existing.requirements,
        callbackTime: str(input.callback_time) ?? existing.callbackTime,
      };
      await ctx.store.updateLead(existing.id, patch);
      return { result: "Lead updated.", event: "lead_captured" };
    }
    const lead: Lead = {
      id: newId("lead"),
      callId: ctx.callId,
      source: ctx.channel === "phone" ? "voice" : "chat",
      name: str(input.name),
      phone: str(input.phone) ?? ctx.callerPhone,
      email: str(input.email),
      company: str(input.company),
      serviceInterest: str(input.service_interest),
      reason: str(input.reason),
      requirements: str(input.requirements),
      callbackTime: str(input.callback_time),
      status: "new",
      notes: [],
      createdAt: now,
      updatedAt: now,
    };
    await ctx.store.createLead(lead);
    return { result: "Lead saved.", event: "lead_captured" };
  }

  if (name === "request_transfer") {
    if (!ctx.transferNumber) {
      return {
        result:
          "No transfer number is configured — tell the caller the sales line is unavailable and offer to take a callback message with take_message.",
      };
    }
    return {
      result: `Transferring to ${ctx.transferNumber}.`,
      event: "transfer_requested",
      transferNumber: ctx.transferNumber,
    };
  }

  if (name === "take_message") {
    const message = str(input.message) ?? "Callback requested.";
    const existing = await findLeadForCall(ctx.store, ctx.callId);
    const now = new Date().toISOString();
    if (existing) {
      await ctx.store.updateLead(existing.id, {
        name: str(input.name) ?? existing.name,
        phone: str(input.phone) ?? existing.phone ?? ctx.callerPhone,
        requirements: message,
        callbackTime: str(input.callback_time) ?? existing.callbackTime,
        reason: existing.reason ?? "callback",
      });
    } else {
      await ctx.store.createLead({
        id: newId("lead"),
        callId: ctx.callId,
        source: ctx.channel === "phone" ? "voice" : "chat",
        name: str(input.name),
        phone: str(input.phone) ?? ctx.callerPhone,
        reason: "callback",
        requirements: message,
        callbackTime: str(input.callback_time),
        status: "new",
        notes: [],
        createdAt: now,
        updatedAt: now,
      });
    }
    if (ctx.callId) {
      const call = await ctx.store.getCall(ctx.callId);
      if (call) {
        call.followUpNeeded = true;
        await ctx.store.upsertCall(call);
      }
    }
    return { result: "Message recorded for a callback.", event: "callback_requested" };
  }

  return { result: `Unknown tool: ${name}. Continue without it.` };
}
