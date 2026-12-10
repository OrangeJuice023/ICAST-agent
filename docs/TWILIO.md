# Twilio Setup

## What to configure

In the [Twilio Console](https://console.twilio.com/), on your CAST phone
number (Voice Configuration):

| Field | Value |
|---|---|
| **A call comes in** | `POST {APP_URL}/api/voice/incoming` |
| **Call status changes** | `POST {APP_URL}/api/voice/status` |

`{APP_URL}` is your deployment's public base URL (the same value as
`NEXT_PUBLIC_APP_URL`). Use `https://` in production — Twilio requires TLS
for webhook URLs on paid numbers.

## Environment

Set these on the deployment (never in frontend code):

- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` — from the Twilio Console.
- `TWILIO_PHONE_NUMBER` — your CAST number in E.164 (e.g. `+14085551234`).

## How validation works

Every voice webhook validates the `X-Twilio-Signature` header with an
edge-compatible HMAC-SHA1 implementation (`lib/twilioVerify.ts`) against the
full request URL + sorted POST params. Requests with a bad signature get
HTTP 403. When `TWILIO_AUTH_TOKEN` is unset (local dev), validation is
skipped so `curl` and the simulator can drive the webhooks.

## Call flow

1. `POST /api/voice/incoming` — flood-guard rate limit, returning-caller
   greeting, creates the call record, replies with `<Gather>` TwiML.
2. `POST /api/voice/respond` — caller speech → receptionist turn (AI tools or
   demo brain) → `<Gather>` to continue, `<Dial>` on transfer, `<Hangup>` on
   goodbye (then post-call analysis runs).
3. `POST /api/voice/status` — on completed/busy/failed/no-answer/canceled,
   finalizes the record (duration, missed detection) and runs analysis for
   calls that never said goodbye.

## Transfers

Set **Dashboard → Settings → Sales transfer number** (E.164). When empty,
the receptionist never attempts a transfer and takes a callback message
instead. The `<Dial>` uses Twilio defaults; unanswered transfers simply end
— the receptionist never claims a transfer succeeded.

## Testing without a Twilio number

- **Call simulator**: `/demo` drives the same brain and saves a labeled
  simulated call.
- **curl**: with no `TWILIO_AUTH_TOKEN` set locally, POST form fields
  (`CallSid`, `From`, `SpeechResult`, `CallStatus`) directly to the three
  webhooks, as in [README](.../README.md#quick-start-no-credentials--demo-mode).
