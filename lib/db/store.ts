import type {
  CallRecord,
  Conversation,
  KbEntry,
  Lead,
  Setting,
} from "../castTypes";

// Storage interface shared by the Postgres adapter and the in-memory demo
// adapter, so routes never care which one is active.
export interface Store {
  listCalls(): Promise<CallRecord[]>;
  getCall(id: string): Promise<CallRecord | undefined>;
  findCallsByPhone(phone: string): Promise<CallRecord[]>;
  upsertCall(call: CallRecord): Promise<CallRecord>;
  setCallFollowUp(id: string, done: boolean): Promise<void>;
  setCallStaffNote(id: string, note: string): Promise<void>;

  listLeads(): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  createLead(lead: Lead): Promise<Lead>;
  updateLead(id: string, patch: Partial<Lead>): Promise<void>;
  setLeadStatus(id: string, status: Lead["status"]): Promise<void>;
  addLeadNote(id: string, text: string): Promise<void>;

  listConversations(): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  saveConversation(conv: Conversation): Promise<Conversation>;

  listKbEntries(): Promise<KbEntry[]>;
  getKbEntry(id: string): Promise<KbEntry | undefined>;
  createKbEntry(entry: KbEntry): Promise<KbEntry>;
  updateKbEntry(entry: KbEntry): Promise<KbEntry>;
  deleteKbEntry(id: string): Promise<void>;

  listSettings(): Promise<Setting[]>;
  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<void>;
}
