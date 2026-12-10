import { NextResponse } from "next/server";
import { isAiConfigured, aiProviderName, aiModel } from "@/lib/ai";
import { isDemoMode } from "@/lib/db";
import { isAuthConfigured } from "@/lib/auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET() {
  const twilio =
    Boolean(process.env.TWILIO_ACCOUNT_SID) &&
    Boolean(process.env.TWILIO_AUTH_TOKEN) &&
    Boolean(process.env.TWILIO_PHONE_NUMBER);
  return NextResponse.json({
    ok: true,
    demoMode: isDemoMode(),
    integrations: {
      ai: isAiConfigured(),
      aiProvider: isAiConfigured() ? aiProviderName() : null,
      aiModel: isAiConfigured() ? aiModel() : null,
      twilio,
      database: !isDemoMode(),
      dashboardAuth: isAuthConfigured(),
    },
    notes: [
      isDemoMode()
        ? "DATABASE_URL unset — running in demo mode with in-memory sample data."
        : "Database connected.",
      isAiConfigured()
        ? "AI receptionist brain active."
        : "No AI key — rule-based demo brain active.",
      twilio ? "Twilio configured." : "Twilio not set — use /demo to simulate calls.",
    ],
  });
}
