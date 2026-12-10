import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { sayAndGather, sayAndHangup, xmlHeaders } from "@/lib/twiml";
import { validateTwilioWebhook } from "@/lib/twilioVerify";
import { rateLimit } from "@/lib/rateLimit";
import { newId } from "@/lib/ids";

export const runtime = "edge";
export const dynamic = "force-dynamic";

// Twilio webhook: a new call arrives.
// Configure the Twilio number's "A call comes in" to POST here:
//   {NEXT_PUBLIC_APP_URL}/api/voice/incoming
export async function POST(req: NextRequest) {
  const form = await req.formData();
  if (!(await validateTwilioWebhook(req, form))) {
    return new NextResponse("invalid signature", { status: 403 });
  }
  const callSid = String(form.get("CallSid") ?? newId("call"));
  const from = String(form.get("From") ?? "unknown");
  const store = getStore();

  // Flood guard: a number hammering the line (robodialers, spam) gets a
  // polite brush-off instead of burning model tokens. 6 calls / 10 min.
  if (from !== "unknown") {
    const rl = rateLimit(`voice:${from}`, 6, 600_000);
    if (!rl.ok) {
      return new NextResponse(
        sayAndHangup(
          "You've reached us several times in the last few minutes. Please try again a little later. Goodbye."
        ),
        { headers: xmlHeaders() }
      );
    }
  }

  // Returning callers get greeted by name.
  const previous = from !== "unknown" ? await store.findCallsByPhone(from) : [];
  const knownName = previous.find((c) => c.callerName)?.callerName;
  const firstName = knownName?.split(" ")[0];

  const greeting =
    (await store.getSetting("greeting")) ??
    "Thank you for calling CAST. How can I help you today?";

  await store.upsertCall({
    id: callSid,
    callerPhone: from,
    callerName: knownName,
    channel: "phone",
    startedAt: new Date().toISOString(),
    outcome: "in_progress",
    transcript: [],
    createdAt: new Date().toISOString(),
  });

  const opening = firstName
    ? `Welcome back to CAST, ${firstName}! How can I help you today?`
    : greeting;

  return new NextResponse(sayAndGather(opening, "/api/voice/respond"), {
    headers: xmlHeaders(),
  });
}
