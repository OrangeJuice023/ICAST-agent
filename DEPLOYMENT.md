# Deployment

The app deploys to **Vercel** and **Cloudflare Pages** from this codebase.
Both run the same edge-runtime routes; pick either (or both — they can share
one Neon database).

## Prerequisites (both targets)

1. **Database** — create a free Neon Postgres project and copy the connection
   string. Then, from a machine with network access:
   ```bash
   DATABASE_URL="<conn-string>" npm run db:migrate
   DATABASE_URL="<conn-string>" npm run db:seed
   ```
2. **Environment variables** — set all of these in the hosting dashboard
   (see [.env.example](.env.example) for the full list):
   `DATABASE_URL`, `AI_PROVIDER`, `AI_API_KEY`, `TWILIO_ACCOUNT_SID`,
   `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `ADMIN_PASSWORD`,
   `SESSION_SECRET`, `NEXT_PUBLIC_APP_URL` (the deployment's public URL).
3. **Twilio number** — follow [docs/TWILIO.md](docs/TWILIO.md) after deploy.

## Vercel

```bash
npx vercel          # preview
npx vercel --prod   # production
```

Or import the repo in the Vercel dashboard (Framework: Next.js, defaults).
No config file needed — native Next.js support. Set the env vars above in
Project Settings → Environment Variables.

## Cloudflare Pages

The project uses `@cloudflare/next-on-pages` (v1.12, pinned for Next 14.2).

**Dashboard (recommended):**

1. Create → Pages → Connect to Git → select this repo.
2. Build command: `npx @cloudflare/next-on-pages`
   (equivalently `npm run pages:build`).
3. Build output directory: (leave default — the adapter manages `.vercel/output`).
4. Add the env vars above (Pages → Settings → Environment variables) and any
   secrets via `wrangler pages secret put <NAME>`.
5. Deploy. `wrangler.toml` in the repo carries the project name and
   compatibility date.

**CLI:**

```bash
npm run pages:build
npx wrangler pages deploy
```

> Note: run `pages:build` on Linux, macOS, or CI. The adapter shells out to
> the Vercel CLI in ways that fail on Windows ("The handle is invalid").
> `next build` passing locally plus all-edge runtimes is the compatibility
> proof; the adapter packaging itself runs at deploy time.

**Preview locally (after a Linux/CI adapter build):**

```bash
npm run pages:preview
```

## Post-deploy checklist

- [ ] `GET /api/health` shows database + AI + Twilio connected (not demo mode).
- [ ] `/dashboard` requires login (set `ADMIN_PASSWORD`/`SESSION_SECRET`).
- [ ] Twilio number webhooks point at the deployment (see docs/TWILIO.md).
- [ ] Place a test call; confirm the record + summary in `/dashboard/calls`.
- [ ] Dashboard → Settings: set the sales transfer number and greeting.
- [ ] Dashboard → Knowledge Base: review seeded FAQs with CAST.
