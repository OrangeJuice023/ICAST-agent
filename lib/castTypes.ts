// CAST domain types. Datetimes are ISO strings (portable across the
// Postgres and in-memory demo adapters, and safe on the edge).
export interface TranscriptTurn {
  role: "caller" | "agent";
  text: string;
  timestamp: string;
}

export type CallOutcome =
  | "in_progress"
  | "faq_answered"
  | "lead_captured"
  | "transferred"
  | "callback_requested"
  | "missed";

export interface CallRecord {
  id: string;
  callerPhone: string;
  callerName?: string;
  channel: "phone" | "web";
  startedAt: string;
  endedAt?: string;
  durationSec?: number;
  outcome: CallOutcome;
  summary?: string;
  intent?: string;
  resolved?: boolean;
  followUpNeeded?: boolean;
  followUpDone?: boolean;
  staffNote?: string;
  transcript: TranscriptTurn[];
  createdAt: string;
}

export type LeadStatus = "new" | "contacted" | "resolved";
export type LeadSource = "voice" | "chat" | "web";

export interface LeadNote {
  text: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  callId?: string;
  source: LeadSource;
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  serviceInterest?: string;
  reason?: string;
  requirements?: string;
  callbackTime?: string;
  status: LeadStatus;
  notes: LeadNote[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  channel: "chat" | "voice";
  startedAt: string;
  endedAt?: string;
  messages: ChatMessage[];
  leadId?: string;
}

export type KbCategory =
  | "company"
  | "service"
  | "faq"
  | "process"
  | "policy"
  | "instruction";

export interface KbEntry {
  id: string;
  category: KbCategory;
  title: string;
  content: string;
  updatedAt: string;
}

export interface Setting {
  key: string;
  value: string;
  updatedAt: string;
}
