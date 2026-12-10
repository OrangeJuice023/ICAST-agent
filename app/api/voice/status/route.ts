import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { analyzeCall } from "@/lib/receptionist/postcall";
import { validateTwilioWebhook } from "@/lib/twilioVerify";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Twilio status callback: fires when the call actually ends (hangup, error,
// no-answer). Finalizes calls that never said "goodbye" — without this they
// would stay in_progress forever and never get analyzed.
// Configure on the Twilio number as the "Call status changes" webhook.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  if (!(await validateTwilioWebhook(req, form))) {
    return new NextResponse("invalid signature", { status: 403 });
  }

  const callSid = String(form.get("CallSid") ?? "");
  const status = String(form.get("CallStatus") ?? "");
  const duration = Number(form.get("CallDuration") ?? NaN);

  if (!["completed", "busy", "failed", "no-answer", "canceled"].includes(status)) {
    return NextResponse.json({ ok: true });
  }

  const store = getStore();
  const call = callSid ? await store.getCall(callSid) : undefined;
  if (!call) return NextResponse.json({ ok: true });

  if (!call.endedAt) {
    call.endedAt = new Date().toISOString();
    if (Number.isFinite(duration)) call.durationSec = duration;
    if (call.transcript.length === 0) call.outcome = "missed";
    await store.upsertCall(call);
    if (call.transcript.length > 0) {
      void analyzeCall(store, call).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true });
}
