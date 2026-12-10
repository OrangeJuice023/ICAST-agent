// Postgres adapter (Drizzle + Neon HTTP). Used whenever DATABASE_URL is set.
import { desc, eq } from "drizzle-orm";
import type { Database } from "./client";
import { calls, conversations, kbEntries, leads, settings } from "./schema";
import type {
  CallRecord,
  Conversation,
  KbEntry,
  Lead,
  Setting,
} from "../castTypes";
import type { Store } from "./store";

export function createPgStore(db: Database): Store {
  return {
    // ----- Calls -----
    async listCalls(): Promise<CallRecord[]> {
      const rows = await db
        .select()
        .from(calls)
        .orderBy(desc(calls.startedAt));
      return rows.map(toCall);
    },
    async getCall(id: string) {
      const rows = await db.select().from(calls).where(eq(calls.id, id));
      return rows[0] ? toCall(rows[0]) : undefined;
    },
    async findCallsByPhone(phone: string) {
      const rows = await db
        .select()
        .from(calls)
        .where(eq(calls.callerPhone, phone))
        .orderBy(desc(calls.startedAt));
      return rows.map(toCall);
    },
    async upsertCall(call: CallRecord) {
      await db
        .insert(calls)
        .values(fromCall(call))
        .onConflictDoUpdate({ target: calls.id, set: fromCall(call) });
      return call;
    },
    async setCallFollowUp(id: string, done: boolean) {
      await db
        .update(calls)
        .set({ followUpDone: done })
        .where(eq(calls.id, id));
    },
    async setCallStaffNote(id: string, note: string) {
      await db
        .update(calls)
        .set({ staffNote: note })
        .where(eq(calls.id, id));
    },

    // ----- Leads -----
    async listLeads(): Promise<Lead[]> {
      const rows = await db
        .select()
        .from(leads)
        .orderBy(desc(leads.createdAt));
      return rows.map(toLead);
    },
    async getLead(id: string) {
      const rows = await db.select().from(leads).where(eq(leads.id, id));
      return rows[0] ? toLead(rows[0]) : undefined;
    },
    async createLead(lead: Lead) {
      await db.insert(leads).values(fromLead(lead));
      return lead;
    },
    async updateLead(id: string, patch: Partial<Lead>) {
      const set: Record<string, unknown> = { updatedAt: new Date().toISOString() };
      if (patch.name !== undefined) set.name = patch.name;
      if (patch.phone !== undefined) set.phone = patch.phone;
      if (patch.email !== undefined) set.email = patch.email;
      if (patch.company !== undefined) set.company = patch.company;
      if (patch.serviceInterest !== undefined) set.serviceInterest = patch.serviceInterest;
      if (patch.reason !== undefined) set.reason = patch.reason;
      if (patch.requirements !== undefined) set.requirements = patch.requirements;
      if (patch.callbackTime !== undefined) set.callbackTime = patch.callbackTime;
      await db.update(leads).set(set).where(eq(leads.id, id));
    },
    async setLeadStatus(id: string, status: Lead["status"]) {
      await db
        .update(leads)
        .set({ status, updatedAt: new Date().toISOString() })
        .where(eq(leads.id, id));
    },
    async addLeadNote(id: string, text: string) {
      const lead = await this.getLead(id);
      if (!lead) return;
      lead.notes.push({ text, createdAt: new Date().toISOString() });
      await db
        .update(leads)
        .set({ notes: lead.notes, updatedAt: new Date().toISOString() })
        .where(eq(leads.id, id));
    },

    // ----- Conversations -----
    async listConversations(): Promise<Conversation[]> {
      const rows = await db
        .select()
        .from(conversations)
        .orderBy(desc(conversations.startedAt));
      return rows.map(toConversation);
    },
    async getConversation(id: string) {
      const rows = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, id));
      return rows[0] ? toConversation(rows[0]) : undefined;
    },
    async saveConversation(conv: Conversation) {
      await db
        .insert(conversations)
        .values(fromConversation(conv))
        .onConflictDoUpdate({
          target: conversations.id,
          set: fromConversation(conv),
        });
      return conv;
    },

    // ----- Knowledge base -----
    async listKbEntries(): Promise<KbEntry[]> {
      return db.select().from(kbEntries);
    },
    async getKbEntry(id: string) {
      const rows = await db
        .select()
        .from(kbEntries)
        .where(eq(kbEntries.id, id));
      return rows[0];
    },
    async createKbEntry(entry: KbEntry) {
      await db.insert(kbEntries).values(entry);
      return entry;
    },
    async updateKbEntry(entry: KbEntry) {
      await db
        .update(kbEntries)
        .set({
          category: entry.category,
          title: entry.title,
          content: entry.content,
          updatedAt: entry.updatedAt,
        })
        .where(eq(kbEntries.id, entry.id));
      return entry;
    },
    async deleteKbEntry(id: string) {
      await db.delete(kbEntries).where(eq(kbEntries.id, id));
    },

    // ----- Settings -----
    async listSettings(): Promise<Setting[]> {
      return db.select().from(settings);
    },
    async getSetting(key: string) {
      const rows = await db
        .select()
        .from(settings)
        .where(eq(settings.key, key));
      return rows[0]?.value;
    },
    async setSetting(key: string, value: string) {
      const now = new Date().toISOString();
      await db
        .insert(settings)
        .values({ key, value, updatedAt: now })
        .onConflictDoUpdate({
          target: settings.key,
          set: { value, updatedAt: now },
        });
    },
  };
}

type CallRow = typeof calls.$inferSelect;
type LeadRow = typeof leads.$inferSelect;
type ConversationRow = typeof conversations.$inferSelect;

function toCall(r: CallRow): CallRecord {
  return {
    id: r.id,
    callerPhone: r.callerPhone,
    callerName: r.callerName ?? undefined,
    channel: r.channel as CallRecord["channel"],
    startedAt: r.startedAt,
    endedAt: r.endedAt ?? undefined,
    durationSec: r.durationSec ?? undefined,
    outcome: r.outcome,
    summary: r.summary ?? undefined,
    intent: r.intent ?? undefined,
    resolved: r.resolved ?? undefined,
    followUpNeeded: r.followUpNeeded ?? undefined,
    followUpDone: r.followUpDone ?? undefined,
    staffNote: r.staffNote ?? undefined,
    transcript: r.transcript,
    createdAt: r.createdAt,
  };
}

function fromCall(c: CallRecord) {
  return {
    id: c.id,
    callerPhone: c.callerPhone,
    callerName: c.callerName ?? null,
    channel: c.channel,
    startedAt: c.startedAt,
    endedAt: c.endedAt ?? null,
    durationSec: c.durationSec ?? null,
    outcome: c.outcome,
    summary: c.summary ?? null,
    intent: c.intent ?? null,
    resolved: c.resolved ?? null,
    followUpNeeded: c.followUpNeeded ?? null,
    followUpDone: c.followUpDone ?? null,
    staffNote: c.staffNote ?? null,
    transcript: c.transcript,
    createdAt: c.createdAt,
  };
}

function toLead(r: LeadRow): Lead {
  return {
    id: r.id,
    callId: r.callId ?? undefined,
    source: r.source,
    name: r.name ?? undefined,
    phone: r.phone ?? undefined,
    email: r.email ?? undefined,
    company: r.company ?? undefined,
    serviceInterest: r.serviceInterest ?? undefined,
    reason: r.reason ?? undefined,
    requirements: r.requirements ?? undefined,
    callbackTime: r.callbackTime ?? undefined,
    status: r.status,
    notes: r.notes,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function fromLead(l: Lead) {
  return {
    id: l.id,
    callId: l.callId ?? null,
    source: l.source,
    name: l.name ?? null,
    phone: l.phone ?? null,
    email: l.email ?? null,
    company: l.company ?? null,
    serviceInterest: l.serviceInterest ?? null,
    reason: l.reason ?? null,
    requirements: l.requirements ?? null,
    callbackTime: l.callbackTime ?? null,
    status: l.status,
    notes: l.notes,
    createdAt: l.createdAt,
    updatedAt: l.updatedAt,
  };
}

function toConversation(r: ConversationRow): Conversation {
  return {
    id: r.id,
    channel: r.channel as Conversation["channel"],
    startedAt: r.startedAt,
    endedAt: r.endedAt ?? undefined,
    messages: r.messages,
    leadId: r.leadId ?? undefined,
  };
}

function fromConversation(c: Conversation) {
  return {
    id: c.id,
    channel: c.channel,
    startedAt: c.startedAt,
    endedAt: c.endedAt ?? null,
    messages: c.messages,
    leadId: c.leadId ?? null,
  };
}
