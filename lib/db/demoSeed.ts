// Realistic sample records for demo mode. Clearly sample data — names and
// numbers are fictitious, flagged DEMO in the dashboard.
import type { CallRecord, Conversation, Lead } from "../castTypes";

export const demoCalls: CallRecord[] = [
  {
    id: "call_demo_1",
    callerPhone: "+15551230001",
    callerName: "Maria Santos",
    channel: "phone",
    startedAt: "2026-12-08T02:14:00.000Z",
    endedAt: "2026-12-08T02:18:22.000Z",
    durationSec: 262,
    outcome: "lead_captured",
    summary:
      "Caller runs a logistics company and asked about executive assistant support for inbox and calendar. Receptionist explained the role, captured contact details and requirements, and offered a discovery call.",
    intent: "service_inquiry",
    resolved: true,
    followUpNeeded: true,
    followUpDone: false,
    transcript: [
      {
        role: "agent",
        text: "Thank you for calling CAST, Collab Asia Solutions and Technologies. How can I help you today?",
        timestamp: "2026-12-08T02:14:00.000Z",
      },
      {
        role: "caller",
        text: "Hi, I run a small logistics company and my inbox is out of control. Do you have assistants who handle email?",
        timestamp: "2026-12-08T02:14:20.000Z",
      },
      {
        role: "agent",
        text: "Yes — our Executive Assistant takes over inbox, calendar, and follow-ups, and drafts replies with AI that are reviewed before they go out. May I take your name and the best number to reach you?",
        timestamp: "2026-12-08T02:14:45.000Z",
      },
      {
        role: "caller",
        text: "Maria Santos, five five five one two three zero zero zero one. Email maria at santoslogistics dot com.",
        timestamp: "2026-12-08T02:15:30.000Z",
      },
      {
        role: "agent",
        text: "Thank you, Maria. Would you like me to book you a free discovery call with our sales team, or prefer a callback?",
        timestamp: "2026-12-08T02:16:05.000Z",
      },
      {
        role: "caller",
        text: "A callback tomorrow morning works.",
        timestamp: "2026-12-08T02:16:20.000Z",
      },
      {
        role: "agent",
        text: "Done — I have a callback for tomorrow morning about executive assistant support for your inbox. Anything else I can help with?",
        timestamp: "2026-12-08T02:16:40.000Z",
      },
    ],
    createdAt: "2026-12-08T02:14:00.000Z",
  },
  {
    id: "call_demo_2",
    callerPhone: "+15551230002",
    channel: "phone",
    startedAt: "2026-12-09T06:02:00.000Z",
    endedAt: "2026-12-09T06:04:10.000Z",
    durationSec: 130,
    outcome: "faq_answered",
    summary:
      "Caller asked where assistants are based and how to get started. Answered from the knowledge base; caller declined to leave details.",
    intent: "general_question",
    resolved: true,
    followUpNeeded: false,
    followUpDone: false,
    transcript: [
      {
        role: "agent",
        text: "Thank you for calling CAST. How can I help you today?",
        timestamp: "2026-12-09T06:02:00.000Z",
      },
      {
        role: "caller",
        text: "Where are your assistants located?",
        timestamp: "2026-12-09T06:02:15.000Z",
      },
      {
        role: "agent",
        text: "Our assistants are Filipino professionals based in the Philippines, working with leaders in the US and Canada across time zones. Can I help you get started with a free discovery call?",
        timestamp: "2026-12-09T06:02:40.000Z",
      },
      {
        role: "caller",
        text: "Just looking for now, thanks.",
        timestamp: "2026-12-09T06:03:00.000Z",
      },
    ],
    createdAt: "2026-12-09T06:02:00.000Z",
  },
  {
    id: "call_demo_3",
    callerPhone: "+15551230003",
    callerName: "James Reid",
    channel: "phone",
    startedAt: "2026-12-09T09:41:00.000Z",
    endedAt: "2026-12-09T09:44:35.000Z",
    durationSec: 215,
    outcome: "callback_requested",
    summary:
      "Caller asked detailed pricing questions the knowledge base does not cover. Receptionist declined to quote, offered transfer; no sales agent available, so a callback message was taken.",
    intent: "pricing",
    resolved: false,
    followUpNeeded: true,
    followUpDone: false,
    transcript: [
      {
        role: "agent",
        text: "Thank you for calling CAST. How can I help you today?",
        timestamp: "2026-12-09T09:41:00.000Z",
      },
      {
        role: "caller",
        text: "How much does a project manager cost per month? I need exact numbers.",
        timestamp: "2026-12-09T09:41:25.000Z",
      },
      {
        role: "agent",
        text: "Pricing is matched to the role and workload on a free discovery call, so I can't quote exact numbers — but I can connect you with sales or take a message for a callback. Which do you prefer?",
        timestamp: "2026-12-09T09:41:55.000Z",
      },
      {
        role: "caller",
        text: "Transfer me.",
        timestamp: "2026-12-09T09:42:20.000Z",
      },
      {
        role: "agent",
        text: "Our sales line isn't answering right now, so let me take a message. Your name and number?",
        timestamp: "2026-12-09T09:42:45.000Z",
      },
      {
        role: "caller",
        text: "James Reid, five five five one two three zero zero zero three. Call after 2pm.",
        timestamp: "2026-12-09T09:43:10.000Z",
      },
    ],
    createdAt: "2026-12-09T09:41:00.000Z",
  },
];

export const demoLeads: Lead[] = [
  {
    id: "lead_demo_1",
    callId: "call_demo_1",
    source: "voice",
    name: "Maria Santos",
    phone: "+15551230001",
    email: "maria@santoslogistics.com",
    company: "Santos Logistics",
    serviceInterest: "Executive Assistant",
    reason: "service_inquiry",
    requirements: "Inbox and calendar support for a small logistics company.",
    callbackTime: "Tomorrow morning",
    status: "new",
    notes: [],
    createdAt: "2026-12-08T02:18:22.000Z",
    updatedAt: "2026-12-08T02:18:22.000Z",
  },
  {
    id: "lead_demo_2",
    callId: "call_demo_3",
    source: "voice",
    name: "James Reid",
    phone: "+15551230003",
    serviceInterest: "Project Manager",
    reason: "pricing",
    requirements: "Caller wants exact monthly pricing; transfer unavailable, callback requested.",
    callbackTime: "After 2pm",
    status: "new",
    notes: [],
    createdAt: "2026-12-09T09:44:35.000Z",
    updatedAt: "2026-12-09T09:44:35.000Z",
  },
  {
    id: "lead_demo_3",
    source: "chat",
    name: "Priya Nair",
    email: "priya@northwind.example",
    company: "Northwind",
    serviceInterest: "Creative Assistant",
    reason: "service_inquiry",
    requirements: "Brand refresh and monthly social graphics.",
    status: "contacted",
    notes: [
      {
        text: "Sent intro email with discovery-call booking link.",
        createdAt: "2026-12-09T10:15:00.000Z",
      },
    ],
    createdAt: "2026-12-07T14:20:00.000Z",
    updatedAt: "2026-12-09T10:15:00.000Z",
  },
];

export const demoConversations: Conversation[] = [
  {
    id: "conv_demo_1",
    channel: "chat",
    startedAt: "2026-12-07T14:18:00.000Z",
    endedAt: "2026-12-07T14:24:00.000Z",
    messages: [
      {
        role: "user",
        content: "Do you handle social media graphics?",
        timestamp: "2026-12-07T14:18:00.000Z",
      },
      {
        role: "assistant",
        content:
          "Yes — our Creative Assistant designs branded marketing materials including social graphics, pitch decks, and sales collateral. What's your name and email so our team can follow up?",
        timestamp: "2026-12-07T14:18:30.000Z",
      },
      {
        role: "user",
        content: "Priya Nair, priya@northwind.example",
        timestamp: "2026-12-07T14:19:00.000Z",
      },
      {
        role: "assistant",
        content:
          "Thanks Priya — I've passed your details to our team. They respond within one business day. Anything else I can help with?",
        timestamp: "2026-12-07T14:19:20.000Z",
      },
    ],
    leadId: "lead_demo_3",
  },
];
