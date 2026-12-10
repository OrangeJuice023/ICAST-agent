import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { runReceptionistTurn } from "@/lib/receptionist/turn";
import { analyzeCall } from "@/lib/receptionist/postcall";
import { validateTwilioWebhook } from "@/lib/twilioVerify";
import {
  sayAndGather,
  sayAndHangup,
  sayAndTransfer,
  xmlHeaders,
} from "@/lib/twiml";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const GOODBYE_MARKERS = [
  "goodbye",
  "bye",
  "thank you, that's all",
  "that's all",
  "nothing else",
];

// Twilio webhook: caller finished speaking; generate the reply.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  if (!(await validateTwilioWebhook(req, form))) {
    return new NextResponse("invalid signature", { status: 403 });
  }
  const callSid = String(form.get("CallSid") ?? "");
  const speech = String(form.get("SpeechResult") ?? "").trim();
  const store = getStore();
  const call = callSid ? await store.getCall(callSid) : undefined;

  // Silence: gently re-prompt.
  if (!speech) {
    return new NextResponse(
      sayAndGather("Are you still there? How can I help you?", "/api/voice/respond"),
      { headers: xmlHeaders() }
    );
  }

  const history =
    call?.transcript.map((t) => ({
      role: t.role === "caller" ? ("user" as const) : ("assistant" as const),
      content: t.text,
    })) ?? [];

  const { reply, events, transferRequested, transferNumber, endCall } =
    await runReceptionistTurn({
      store,
      history,
      message: speech,
      callerPhone: call?.callerPhone,
      callId: call?.id,
      channel: "phone",
    });

  // Persist transcript + outcome.
  if (call) {
    const now = new Date().toISOString();
    call.transcript.push(
      { role: "caller", text: speech, timestamp: now },
      { role: "agent", text: reply, timestamp: now }
    );
    if (events.includes("transfer_requested")) call.outcome = "transferred";
    else if (events.includes("callback_requested")) call.outcome = "callback_requested";
    else if (events.includes("lead_captured") || events.includes("lead_updated"))
      call.outcome = "lead_captured";
    else if (call.outcome === "in_progress") call.outcome = "faq_answered";
    await store.upsertCall(call);
  }

  if (transferRequested && transferNumber) {
    return new NextResponse(sayAndTransfer(reply, transferNumber), {
      headers: xmlHeaders(),
    });
  }

  const callerDone =
    endCall || GOODBYE_MARKERS.some((m) => speech.toLowerCase().includes(m));
  if (callerDone) {
    if (call) {
      call.endedAt = new Date().toISOString();
      await store.upsertCall(call);
      // Post-call intelligence must not delay the goodbye TwiML.
      void analyzeCall(store, call).catch(() => {});
    }
    return new NextResponse(sayAndHangup(reply), { headers: xmlHeaders() });
  }

  return new NextResponse(sayAndGather(reply, "/api/voice/respond"), {
    headers: xmlHeaders(),
  });
}
