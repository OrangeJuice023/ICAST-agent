import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
} from "drizzle-orm/pg-core";
import type {
  CallOutcome,
  ChatMessage,
  KbCategory,
  LeadNote,
  LeadSource,
  LeadStatus,
  TranscriptTurn,
} from "../castTypes";

export const calls = pgTable("calls", {
  id: text("id").primaryKey(),
  callerPhone: text("caller_phone").notNull(),
  callerName: text("caller_name"),
  channel: text("channel").notNull(),
  startedAt: text("started_at").notNull(),
  endedAt: text("ended_at"),
  durationSec: integer("duration_sec"),
  outcome: text("outcome").notNull().$type<CallOutcome>(),
  summary: text("summary"),
  intent: text("intent"),
  resolved: boolean("resolved"),
  followUpNeeded: boolean("follow_up_needed"),
  followUpDone: boolean("follow_up_done"),
  staffNote: text("staff_note"),
  transcript: jsonb("transcript").notNull().$type<TranscriptTurn[]>(),
  createdAt: text("created_at").notNull(),
});

export const leads = pgTable("leads", {
  id: text("id").primaryKey(),
  callId: text("call_id"),
  source: text("source").notNull().$type<LeadSource>(),
  name: text("name"),
  phone: text("phone"),
  email: text("email"),
  company: text("company"),
  serviceInterest: text("service_interest"),
  reason: text("reason"),
  requirements: text("requirements"),
  callbackTime: text("callback_time"),
  status: text("status").notNull().$type<LeadStatus>(),
  notes: jsonb("notes").notNull().$type<LeadNote[]>(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  channel: text("channel").notNull(),
  startedAt: text("started_at").notNull(),
  endedAt: text("ended_at"),
  messages: jsonb("messages").notNull().$type<ChatMessage[]>(),
  leadId: text("lead_id"),
});

export const kbEntries = pgTable("kb_entries", {
  id: text("id").primaryKey(),
  category: text("category").notNull().$type<KbCategory>(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});
