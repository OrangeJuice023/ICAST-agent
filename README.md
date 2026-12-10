# CAST Website + AI Receptionist MVP

A CAST-branded website with an AI receptionist (voice + chat), lead capture,
and an admin dashboard. Built on [Aiva](https://github.com/7XLabs/Aiva) (MIT —
see [LICENSE](LICENSE) and attribution below).

**Deploy targets:** Vercel and Cloudflare Pages from this same codebase.
All API routes run on the edge runtime; persistence is Drizzle ORM over Neon's
HTTP driver (works on Node and edge). No filesystem writes, no Node-only APIs
in shipped code.

## What it does

- **Website** (`/`, `/services`, `/about`, `/contact`) — CAST positioning,
  services, and a working contact form. Content is from castph.com.
- **Voice receptionist** (`/api/voice/*`) — answers Twilio calls, speaks from
  the approved knowledge base, captures leads conversationally, transfers to
  sales when configured, takes callback messages otherwise, and writes a
  post-call summary with follow-up flags.
- **Chatbot** (floating widget + `/api/chat`) — same brain and knowledge base
  as the voice agent, with lead capture and dashboard persistence.
- **Call simulator** (`/demo`) — drives the real receptionist brain in the
  browser and saves a clearly-labeled *simulated* call record. No real call.
- **Admin dashboard** (`/dashboard`) — overview, call records with transcripts
  and summaries, lead management (status + notes), knowledge-base CRUD, and
  settings. Password login with signed session cookies.

## Quick start (no credentials — demo mode)

```bash
npm install
npm run dev:demo
```

This starts the app on http://localhost:3100 plus a local demo-state sidecar
on :3101 (shared JSON persistence across routes, stored in gitignored
`data/demo-store.json`). Without `DATABASE_URL`/AI keys/Twilio, the app runs
in **explicitly labeled demo mode**: realistic sample data and a rule-based
receptionist brain. Reset demo data: `POST http://127.0.0.1:3101/reset`.

Try it:

1. Open http://localhost:3100/demo — hold a simulated call, end it, and see
   the record under `/dashboard/calls`.
2. Chat via the floating widget — leave contact details, watch a lead appear
   under `/dashboard/leads`.
3. Edit `/dashboard/knowledge` — the next conversation uses the new answer.
4. `GET /api/health` shows which integrations are live.

## Full setup

```bash
cp .env.example .env.local   # fill in values below
npm run db:migrate           # create tables (needs DATABASE_URL)
npm run db:seed              # load CAST knowledge base + settings
npm run dev
```

| Variable | Required for | Notes |
|---|---|---|
| `DATABASE_URL` | Persistence | Neon Postgres recommended (HTTP driver). Unset = demo mode. |
| `AI_PROVIDER` | AI brain | `anthropic` (default) or `openai-compatible`. |
| `AI_API_KEY` | AI brain | Or `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`. Unset = rule-based demo brain. |
| `AI_MODEL` | AI brain | Default `claude-opus-4-8` / `gpt-4o-mini`. |
| `AI_BASE_URL` | openai-compatible | Default `https://api.openai.com/v1`. |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | Live calls | Unset = webhook signature checks skipped (dev) — see [Twilio setup](docs/TWILIO.md). |
| `TRANSFER_NUMBER` | Legacy | Prefer the dashboard **Settings → Sales transfer number**. |
| `ADMIN_PASSWORD` / `SESSION_SECRET` | Dashboard lock | Unset = dashboard open (local dev only). |
| `NEXT_PUBLIC_APP_URL` | Webhooks/links | Public base URL of the deployment. |

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `dev:demo` | Dev server / dev + demo sidecar |
| `npm test` / `run typecheck` / `run build` | Tests / types / production build |
| `npm run db:generate` / `db:migrate` / `db:seed` | Drizzle migration workflow + seed |
| `npm run pages:build` | Cloudflare Pages adapter build (run on Linux/macOS/CI — the adapter shells out in ways Windows doesn't support) |
| `npm run doctor` | Environment diagnostics |

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel and Cloudflare Pages
instructions, [docs/TWILIO.md](docs/TWILIO.md) for phone-number setup, and
[REMAINING.md](REMAINING.md) for what still needs CAST credentials/approval.

## Architecture

```text
Caller ──▶ Twilio Voice ──▶ /api/voice/incoming (greeting + <Gather>)
                        └──▶ /api/voice/respond (speech → receptionist turn → TwiML)
                        └──▶ /api/voice/status  (finalize + post-call analysis)
Visitor ──▶ Chat widget ──▶ /api/chat (same turn runner, conversation persisted)
Team ──▶ /dashboard ◀── /api/admin/* (overview, calls, leads, kb, settings)
                                    ▲
Store: DATABASE_URL ? Drizzle/Neon : demo sidecar (local) / memory (fallback)
Brain: AI key ? provider w/ tools (capture_lead, request_transfer, take_message)
                 : rule-based demo brain over the same KB
```

## Attribution

Voice-loop architecture adapted from [Aiva](https://github.com/7XLabs/Aiva)
by 7XLabs, MIT licensed. Original `LICENSE` retained; appointments, orders,
SMS, and multi-business features were removed as out of scope for this MVP.
