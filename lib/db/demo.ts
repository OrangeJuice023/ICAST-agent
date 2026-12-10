// In-memory demo adapter: used when DATABASE_URL is unset so the MVP runs
// anywhere with zero setup. Data resets on restart — the dashboard and
// health endpoint label this mode explicitly.
import type {
  CallRecord,
  Conversation,
  KbEntry,
  Lead,
  Setting,
} from "../castTypes";
import { seedKbEntries, seedSettings } from "./castSeed";
import { demoCalls, demoConversations, demoLeads } from "./demoSeed";
import type { Store } from "./store";

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function createDemoStore(): Store {
  const calls = new Map<string, CallRecord>(demoCalls.map((c) => [c.id, clone(c)]));
  const leads = new Map<string, Lead>(demoLeads.map((l) => [l.id, clone(l)]));
  const conversations = new Map<string, Conversation>(
    demoConversations.map((c) => [c.id, clone(c)])
  );
  const kb = new Map<string, KbEntry>(seedKbEntries.map((e) => [e.id, clone(e)]));
  const settings = new Map<string, Setting>(
    seedSettings.map((s) => [s.key, clone(s)])
  );

  const byStartedDesc = <T extends { startedAt: string }>(rows: T[]) =>
    rows.sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));

  return {
    async listCalls() {
      return byStartedDesc([...calls.values()]).map(clone);
    },
    async getCall(id) {
      const c = calls.get(id);
      return c ? clone(c) : undefined;
    },
    async findCallsByPhone(phone) {
      return byStartedDesc([...calls.values()].filter((c) => c.callerPhone === phone)).map(
        clone
      );
    },
    async upsertCall(call) {
      calls.set(call.id, clone(call));
      return clone(call);
    },
    async setCallFollowUp(id, done) {
      const c = calls.get(id);
      if (c) c.followUpDone = done;
    },
    async setCallStaffNote(id, note) {
      const c = calls.get(id);
      if (c) c.staffNote = note;
    },

    async listLeads() {
      return [...leads.values()]
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .map(clone);
    },
    async getLead(id) {
      const l = leads.get(id);
      return l ? clone(l) : undefined;
    },
    async createLead(lead) {
      leads.set(lead.id, clone(lead));
      return clone(lead);
    },
    async updateLead(id, patch) {
      const l = leads.get(id);
      if (l) {
        Object.assign(l, patch, { id: l.id, updatedAt: new Date().toISOString() });
      }
    },
    async setLeadStatus(id, status) {
      const l = leads.get(id);
      if (l) {
        l.status = status;
        l.updatedAt = new Date().toISOString();
      }
    },
    async addLeadNote(id, text) {
      const l = leads.get(id);
      if (l) l.notes.push({ text, createdAt: new Date().toISOString() });
    },

    async listConversations() {
      return byStartedDesc([...conversations.values()]).map(clone);
    },
    async getConversation(id) {
      const c = conversations.get(id);
      return c ? clone(c) : undefined;
    },
    async saveConversation(conv) {
      conversations.set(conv.id, clone(conv));
      return clone(conv);
    },

    async listKbEntries() {
      return [...kb.values()].map(clone);
    },
    async getKbEntry(id) {
      const e = kb.get(id);
      return e ? clone(e) : undefined;
    },
    async createKbEntry(entry) {
      kb.set(entry.id, clone(entry));
      return clone(entry);
    },
    async updateKbEntry(entry) {
      kb.set(entry.id, clone(entry));
      return clone(entry);
    },
    async deleteKbEntry(id) {
      kb.delete(id);
    },

    async listSettings() {
      return [...settings.values()].map(clone);
    },
    async getSetting(key) {
      return settings.get(key)?.value;
    },
    async setSetting(key, value) {
      settings.set(key, { key, value, updatedAt: new Date().toISOString() });
    },
  };
}
