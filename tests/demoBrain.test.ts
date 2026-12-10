import { test } from "node:test";
import assert from "node:assert/strict";
import { demoBrainReply, type DemoBrainInput } from "../lib/demoBrain";
import { seedKbEntries } from "../lib/db/castSeed";

function input(overrides: Partial<DemoBrainInput>): DemoBrainInput {
  return {
    kb: seedKbEntries,
    greeting: "Thank you for calling CAST.",
    transferNumber: "+15550000000",
    bookingHint: "",
    history: [],
    message: "",
    knownLead: {},
    ...overrides,
  };
}

test("greets on first-turn hello", () => {
  const r = demoBrainReply(input({ message: "hello" }));
  assert.equal(r.reply, "Thank you for calling CAST.");
  assert.deepEqual(r.events, []);
});

test("answers FAQs from the knowledge base", () => {
  const r = demoBrainReply(
    input({ message: "Where are your assistants based?", history: [{ role: "user", content: "hi" }] })
  );
  assert.ok(r.reply.includes("Philippines"));
  assert.ok(r.events.includes("faq_answered"));
});

test("never invents pricing", () => {
  const r = demoBrainReply(
    input({
      message: "How much does a project manager cost per month?",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.ok(!/\$\d/.test(r.reply));
  // Either answers from the pricing FAQ or starts capturing the lead —
  // both paths must avoid quoting numbers.
  const mentionsDiscovery = r.reply.toLowerCase().includes("discovery call");
  const capturing = r.events.includes("lead_updated");
  assert.ok(mentionsDiscovery || capturing);
});

test("captures contact details from the message", () => {
  const r = demoBrainReply(
    input({
      message: "I'm Ana, reach me at 555-123-4567",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.equal(r.leadPatch?.phone, "555-123-4567");
  assert.ok(r.events.includes("lead_updated"));
});

test("detects service interest", () => {
  const r = demoBrainReply(
    input({
      message: "I need help with my inbox and calendar",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.equal(r.leadPatch?.serviceInterest, "Executive Assistant");
});

test("requests transfer when a number is configured", () => {
  const r = demoBrainReply(
    input({
      message: "Can I talk to a human please?",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.equal(r.transferRequested, true);
  assert.ok(r.events.includes("transfer_requested"));
});

test("takes a message when no transfer number is configured", () => {
  const r = demoBrainReply(
    input({
      message: "Transfer me to sales",
      transferNumber: "",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.equal(r.transferRequested, undefined);
  assert.ok(r.events.includes("callback_requested"));
  assert.ok(r.reply.toLowerCase().includes("message"));
});

test("ends the call on goodbye", () => {
  const r = demoBrainReply(
    input({
      message: "Thanks, that's all. Goodbye!",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.equal(r.endCall, true);
  assert.ok(r.events.includes("call_ended"));
});

test("falls back honestly when the KB has no answer", () => {
  const r = demoBrainReply(
    input({
      message: "Do you offer interpretive dance classes?",
      history: [{ role: "user", content: "hi" }],
    })
  );
  assert.ok(r.reply.toLowerCase().includes("don't have that information"));
});
