// Seed content for the CAST knowledge base and settings.
// Every claim below is taken from castph.com (fetched Dec 2026).
// Anything CAST has not published (pricing, hours, guarantees) is
// deliberately absent — the receptionist must never invent it.
import type { KbEntry, Setting } from "../castTypes";

const now = new Date().toISOString();

export const seedKbEntries: KbEntry[] = [
  {
    id: "kb_company",
    category: "company",
    title: "About CAST",
    content:
      "Collab Asia Solutions & Technologies (CAST) matches business owners, directors, and executives in the US and Canada with a dedicated virtual assistant based in the Philippines. CAST trains the assistants, manages them, and stands behind the work. Vision: make lasting partnership, not task lists, the benchmark for virtual support. Mission: pair growth-minded leaders in the US and Canada with skilled Filipino professionals and stand behind each pairing.",
    updatedAt: now,
  },
  {
    id: "kb_exec",
    category: "service",
    title: "Executive Assistant",
    content:
      "The one who keeps your day-to-day running. The executive assistant learns how you work, then takes over your calendar, inbox, and follow-ups. Capabilities: manage calendar and scheduling across time zones; handle email and inbox; follow up with leads and clients; admin, documents, and updates; draft replies with AI and review each one before it goes out. Ideal for leaders who still handle their own admin.",
    updatedAt: now,
  },
  {
    id: "kb_creative",
    category: "service",
    title: "Creative Assistant",
    content:
      "The creative eye behind your business. The creative assistant keeps your brand consistent and your online presence current. Capabilities: develop and refine branding and brand guidelines; design branded marketing materials such as sales collateral, pitch decks, and social graphics; build and update your website so it reflects what you offer.",
    updatedAt: now,
  },
  {
    id: "kb_pm",
    category: "service",
    title: "Project Manager",
    content:
      "The steady hand that keeps every project moving. The project manager keeps team, tools, and deadlines working together. Capabilities: track tasks and deadlines and keep milestones on schedule; coordinate across people, systems, and tools including across time zones; run progress check-ins and flag bottlenecks early; follow projects through to finish.",
    updatedAt: now,
  },
  {
    id: "kb_process",
    category: "process",
    title: "How to get started",
    content:
      "Three ways to start: (1) Book a Free Discovery Call through the CAST booking page. (2) Take the free 5-minute Leader's Time Audit assessment to see where your hours go and which tasks a managed assistant could take over. (3) Send a message through the contact form with your details; the CAST team responds within one business day. Your assistant is dedicated to your business and managed by CAST from day one.",
    updatedAt: now,
  },
  {
    id: "kb_contact",
    category: "company",
    title: "Contact information",
    content:
      "Email: sales@castph.com. Phone: +1 (408) 459-7780 ext. 103. Office: Unit 214-215 Launchpad Commercecenter Bldg., Commerce Ave. cor. East Asia Drive, Filinvest Corporate City, Alabang, Muntinlupa. The team responds to messages within one business day.",
    updatedAt: now,
  },
  {
    id: "kb_faq_managed",
    category: "faq",
    title: "What does 'managed' mean?",
    content:
      "Your assistant is dedicated to your business, and CAST handles the managing: CAST trains assistants, manages them day to day, and stands behind the work, so support is dependable from day one instead of something you have to supervise yourself.",
    updatedAt: now,
  },
  {
    id: "kb_faq_who",
    category: "faq",
    title: "Who is CAST for?",
    content:
      "Business owners, directors, and executives in the US and Canada who want to hand off day-to-day work — inbox and calendar, brand and website, or projects — to a dedicated assistant. Not sure what to hand off first: take the free Leader's Time Audit.",
    updatedAt: now,
  },
  {
    id: "kb_faq_where",
    category: "faq",
    title: "Where are assistants based?",
    content:
      "Assistants are Filipino professionals based in the Philippines, working with leaders in the US and Canada, including coordination across time zones.",
    updatedAt: now,
  },
  {
    id: "kb_faq_cost",
    category: "faq",
    title: "How much does it cost?",
    content:
      "Pricing is discussed on the free discovery call so it can be matched to the role and workload you need. I can book the discovery call for you, or take your details for a sales callback.",
    updatedAt: now,
  },
  {
    id: "kb_policy",
    category: "policy",
    title: "Response rules",
    content:
      "Only state information from this knowledge base. Never invent pricing, availability, timelines, guarantees, certifications, or policies. If a question is not covered here, say so plainly and offer a human follow-up: book the free discovery call or take a callback message. Never claim a transfer or callback succeeded unless it completed.",
    updatedAt: now,
  },
  {
    id: "kb_instruction",
    category: "instruction",
    title: "Receptionist behavior",
    content:
      "You are the CAST phone and chat receptionist. Greet callers warmly and professionally. Answer questions briefly using only the knowledge base. Collect lead details conversationally, one or two questions at a time: name, contact number, email when appropriate, company, service of interest (Executive Assistant, Creative Assistant, or Project Manager), reason for calling, brief requirements, and preferred callback time. Recognize when a caller needs a human (complex needs, complaints, pricing negotiations) and offer a transfer to sales. If transfer is unavailable, take a message with callback details. End calls by confirming next steps.",
    updatedAt: now,
  },
];

export const seedSettings: Setting[] = [
  {
    key: "companyName",
    value: "CAST — Collab Asia Solutions & Technologies",
    updatedAt: now,
  },
  { key: "contactEmail", value: "sales@castph.com", updatedAt: now },
  { key: "contactPhone", value: "+1 (408) 459-7780 ext. 103", updatedAt: now },
  {
    key: "address",
    value:
      "Unit 214-215 Launchpad Commercecenter Bldg., Commerce Ave. cor. East Asia Drive, Filinvest Corporate City, Alabang, Muntinlupa",
    updatedAt: now,
  },
  {
    key: "operatingHours",
    value: "Not published — set CAST's answering hours here.",
    updatedAt: now,
  },
  {
    key: "transferNumber",
    value: "",
    updatedAt: now,
  },
  {
    key: "greeting",
    value:
      "Thank you for calling CAST, Collab Asia Solutions and Technologies. This is our virtual receptionist. How can I help you today?",
    updatedAt: now,
  },
  {
    key: "bookingUrl",
    value: "https://castph.com/contact/",
    updatedAt: now,
  },
];
