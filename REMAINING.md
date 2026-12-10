# Remaining Requirements (CAST credentials / approval needed)

Checked-in code is complete and verified in demo mode. These items need real
CAST inputs before production use:

## Credentials & services

- [ ] **Neon Postgres `DATABASE_URL`** (or another Postgres with HTTP access)
      + run `db:migrate` and `db:seed`.
- [ ] **AI key**: `AI_API_KEY` (+ `AI_PROVIDER`/`AI_MODEL` if not Anthropic
      defaults). Without it, the rule-based demo brain answers.
- [ ] **Twilio**: account SID, auth token, and the CAST US number; webhooks
      per [docs/TWILIO.md](docs/TWILIO.md).
- [ ] **`ADMIN_PASSWORD` + `SESSION_SECRET`**: long random values on every
      deployment (dashboard is open without them).
- [ ] **Sales transfer number**: Dashboard → Settings (E.164). Empty =
      transfers disabled, messages taken instead.

## Content approval (CAST)

- [ ] Website copy vs. current brand/messaging (all copy sourced from
      castph.com, Dec 2026 — confirm nothing changed).
- [ ] Seeded knowledge base (`lib/db/castSeed.ts`): FAQs, process, policies.
- [ ] Receptionist greeting + behavior instructions.
- [ ] Real testimonials used: Dave (Ministry) and Kevin (Real Estate) quotes
      from castph.com/clients — confirm reuse is approved.
- [ ] Operating hours text (not published on castph.com — currently a
      placeholder setting, never stated to callers).
- [ ] Discovery-call booking URL (currently links to castph.com/contact/ in
      chat; the site CTA uses the public Zoho link).

## Explicitly not built (out of MVP scope)

Outbound campaigns, WhatsApp, full CRM, complex scheduling, Zoho/CRM
integrations, multi-tenant SaaS, streaming voice. Architecture notes: add
routes under `app/api/`, extend the `Store` interface + both adapters, and
add receptionist tools in `lib/receptionist/tools.ts`.
