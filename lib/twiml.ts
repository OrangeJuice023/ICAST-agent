// Tiny TwiML helpers — dependency-free string XML so the voice webhooks
// stay fast and easy to reason about. Single locale/voice (en-US).
const TWILIO_LOCALE = "en-US";
const TWILIO_VOICE = "Polly.Joanna";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function twimlResponse(inner: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`;
}

// Say something, then listen for the caller's speech and post it to actionUrl.
export function sayAndGather(text: string, actionUrl: string): string {
  return twimlResponse(
    `<Gather input="speech" language="${TWILIO_LOCALE}" speechTimeout="auto" action="${esc(
      actionUrl
    )}" method="POST">` +
      `<Say voice="${TWILIO_VOICE}" language="${TWILIO_LOCALE}">${esc(text)}</Say>` +
      `</Gather>` +
      // If the caller stays silent, re-prompt once via the same action.
      `<Redirect method="POST">${esc(actionUrl)}</Redirect>`
  );
}

// Say something and end the call.
export function sayAndHangup(text: string): string {
  return twimlResponse(
    `<Say voice="${TWILIO_VOICE}" language="${TWILIO_LOCALE}">${esc(text)}</Say><Hangup/>`
  );
}

// Say something and dial a human.
export function sayAndTransfer(text: string, humanNumber: string): string {
  return twimlResponse(
    `<Say voice="${TWILIO_VOICE}" language="${TWILIO_LOCALE}">${esc(text)}</Say>` +
      `<Dial>${esc(humanNumber)}</Dial>`
  );
}

export function xmlHeaders() {
  return { "Content-Type": "text/xml" };
}
