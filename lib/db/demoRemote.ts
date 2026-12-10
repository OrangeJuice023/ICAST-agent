// Demo adapter with shared state: talks to the local sidecar over HTTP so
// every route bundle sees the same records. Falls back to per-bundle memory
// when the sidecar isn't reachable (e.g. deployed previews without a DB).
import type {
  CallRecord,
  Conversation,
  KbEntry,
  Lead,
  Setting,
} from "../castTypes";
import { createDemoStore } from "./demo";
import type { Store } from "./store";

interface Snapshot {
  calls: CallRecord[];
  leads: Lead[];
  conversations: Conversation[];
  kb: KbEntry[];
  settings: Setting[];
}

const baseUrl = () =>
  process.env.DEMO_STATE_URL ?? "http://127.0.0.1:3101";

async function fetchSnapshot(): Promise<Snapshot | null> {
  try {
    const res = await fetch(`${baseUrl()}/snapshot`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    return (await res.json()) as Snapshot;
  } catch {
    return null;
  }
}

async function saveSnapshot(snap: Snapshot): Promise<boolean> {
  try {
    const res = await fetch(`${baseUrl()}/snapshot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(snap),
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function createDemoRemoteStore(): Store {
  const fallback = createDemoStore();

  async function read(): Promise<{ snap: Snapshot; shared: boolean }> {
    const snap = await fetchSnapshot();
    if (snap) return { snap, shared: true };
    // Fallback path is handled by delegating whole calls below; this branch
    // only shapes types — actual fallback uses the memory store directly.
    return { snap: await snapshotOf(fallback), shared: false };
  }

  async function snapshotOf(store: Store): Promise<Snapshot> {
    const [calls, leads, conversations, kb, settings] = await Promise.all([
      store.listCalls(),
      store.listLeads(),
      store.listConversations(),
      store.listKbEntries(),
      store.listSettings(),
    ]);
    return { calls, leads, conversations, kb, settings };
  }

  // Run fn against the shared snapshot; if the sidecar is unreachable,
  // run the equivalent fallback call instead.
  async function withSnap<T>(
    fn: (snap: Snapshot) => T,
    save: boolean,
    fallbackCall: () => Promise<T>
  ): Promise<T> {
    const { snap, shared } = await read();
    if (!shared) return fallbackCall();
    const out = fn(snap);
    if (save) {
      const ok = await saveSnapshot(snap);
      if (!ok) return fallbackCall();
    }
    return out === undefined ? out : clone(out);
  }

  const byStartedDesc = <T extends { startedAt: string }>(rows: T[]) =>
    [...rows].sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));

  return {
    async listCalls() {
      return withSnap(
        (s) => byStartedDesc(s.calls),
        false,
        () => fallback.listCalls()
      );
    },
    async getCall(id) {
      return withSnap(
        (s) => s.calls.find((c) => c.id === id),
        false,
        () => fallback.getCall(id)
      );
    },
    async findCallsByPhone(phone) {
      return withSnap(
        (s) => byStartedDesc(s.calls.filter((c) => c.callerPhone === phone)),
        false,
        () => fallback.findCallsByPhone(phone)
      );
    },
    async upsertCall(call) {
      return withSnap(
        (s) => {
          const idx = s.calls.findIndex((c) => c.id === call.id);
          if (idx >= 0) s.calls[idx] = clone(call);
          else s.calls.push(clone(call));
          return call;
        },
        true,
        () => fallback.upsertCall(call)
      );
    },
    async setCallFollowUp(id, done) {
      return withSnap(
        (s) => {
          const c = s.calls.find((x) => x.id === id);
          if (c) c.followUpDone = done;
        },
        true,
        () => fallback.setCallFollowUp(id, done)
      );
    },
    async setCallStaffNote(id, note) {
      return withSnap(
        (s) => {
          const c = s.calls.find((x) => x.id === id);
          if (c) c.staffNote = note;
        },
        true,
        () => fallback.setCallStaffNote(id, note)
      );
    },

    async listLeads() {
      return withSnap(
        (s) =>
          [...s.leads].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
        false,
        () => fallback.listLeads()
      );
    },
    async getLead(id) {
      return withSnap(
        (s) => s.leads.find((l) => l.id === id),
        false,
        () => fallback.getLead(id)
      );
    },
    async createLead(lead) {
      return withSnap(
        (s) => {
          s.leads.push(clone(lead));
          return lead;
        },
        true,
        () => fallback.createLead(lead)
      );
    },
    async updateLead(id, patch) {
      return withSnap(
        (s) => {
          const l = s.leads.find((x) => x.id === id);
          if (l) Object.assign(l, patch, { id: l.id, updatedAt: new Date().toISOString() });
        },
        true,
        () => fallback.updateLead(id, patch)
      );
    },
    async setLeadStatus(id, status) {
      return withSnap(
        (s) => {
          const l = s.leads.find((x) => x.id === id);
          if (l) {
            l.status = status;
            l.updatedAt = new Date().toISOString();
          }
        },
        true,
        () => fallback.setLeadStatus(id, status)
      );
    },
    async addLeadNote(id, text) {
      return withSnap(
        (s) => {
          const l = s.leads.find((x) => x.id === id);
          if (l) l.notes.push({ text, createdAt: new Date().toISOString() });
        },
        true,
        () => fallback.addLeadNote(id, text)
      );
    },

    async listConversations() {
      return withSnap(
        (s) => byStartedDesc(s.conversations),
        false,
        () => fallback.listConversations()
      );
    },
    async getConversation(id) {
      return withSnap(
        (s) => s.conversations.find((c) => c.id === id),
        false,
        () => fallback.getConversation(id)
      );
    },
    async saveConversation(conv) {
      return withSnap(
        (s) => {
          const idx = s.conversations.findIndex((c) => c.id === conv.id);
          if (idx >= 0) s.conversations[idx] = clone(conv);
          else s.conversations.push(clone(conv));
          return conv;
        },
        true,
        () => fallback.saveConversation(conv)
      );
    },

    async listKbEntries() {
      return withSnap(
        (s) => s.kb,
        false,
        () => fallback.listKbEntries()
      );
    },
    async getKbEntry(id) {
      return withSnap(
        (s) => s.kb.find((e) => e.id === id),
        false,
        () => fallback.getKbEntry(id)
      );
    },
    async createKbEntry(entry) {
      return withSnap(
        (s) => {
          s.kb.push(clone(entry));
          return entry;
        },
        true,
        () => fallback.createKbEntry(entry)
      );
    },
    async updateKbEntry(entry) {
      return withSnap(
        (s) => {
          const idx = s.kb.findIndex((e) => e.id === entry.id);
          if (idx >= 0) s.kb[idx] = clone(entry);
          return entry;
        },
        true,
        () => fallback.updateKbEntry(entry)
      );
    },
    async deleteKbEntry(id) {
      return withSnap(
        (s) => {
          s.kb = s.kb.filter((e) => e.id !== id);
        },
        true,
        () => fallback.deleteKbEntry(id)
      );
    },

    async listSettings() {
      return withSnap(
        (s) => s.settings,
        false,
        () => fallback.listSettings()
      );
    },
    async getSetting(key) {
      return withSnap(
        (s) => s.settings.find((x) => x.key === key)?.value,
        false,
        () => fallback.getSetting(key)
      );
    },
    async setSetting(key, value) {
      return withSnap(
        (s) => {
          const idx = s.settings.findIndex((x) => x.key === key);
          const row = { key, value, updatedAt: new Date().toISOString() };
          if (idx >= 0) s.settings[idx] = row;
          else s.settings.push(row);
        },
        true,
        () => fallback.setSetting(key, value)
      );
    },
  };
}
