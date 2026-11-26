# Bitcoin Donation Page

Free, open-source Bitcoin donation pages for financial freedom. Receive support directly, without platform custody or mandatory personal information, using privacy-enhancing Bitcoin payment methods.

Bitcoin Donation Page is a free and open-source application that empowers individuals and organizations to receive financial support directly through Bitcoin.

It is designed for anyone seeking an alternative to traditional donation platforms, particularly people experiencing financial exclusion, geographical restrictions, financial censorship or other barriers to receiving support.

The application enables users to create shareable donation pages without conventional account registration, mandatory personal information or dedicated payment infrastructure.

Users provide at least one of: a Lightning Address, BOLT 12 (via a BIP 353 human-readable address or a raw offer), Silent Payments, or BIP47 payment information. The service generates a shareable page with payment strings and QR codes. Bitcoin Donation Page never receives or holds donations on behalf of its users and supports multiple Bitcoin payment methods with different privacy characteristics. Payments always go directly to the recipient wallet. The platform does not track donations. Pages are controlled through a secure, non-recoverable Edit Key.

## Stack

- Next.js App Router
- shadcn/ui
- PostgreSQL via Drizzle ORM (PGlite is used locally if `DATABASE_URL` is unset)
- Vercel

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without `DATABASE_URL`, the app stores data in a local PGlite database under `.data/pglite`. `npm run dev` / `npm run build` run `npm run db:migrate` first.

## Database

Schema changes are applied with an **explicit migration command**. Visitor requests never run DDL, backfills, or legal seeding.

```bash
npm run db:migrate
```

Migrations are versioned under `drizzle/`, recorded in `schema_migrations` with checksums, and serialized with a PostgreSQL advisory lock on a **direct** connection. Historical migrations are frozen; do not edit applied files — add a new migration instead.

Every migration must stay **backward-compatible** with the previously deployed app. A failed Vercel build after a successful migrate does **not** reverse the migration; the prior deployment keeps serving against the already-migrated database.

### Local

Leave `DATABASE_URL` unset. Data is stored in `.data/pglite`. `predev` / `prebuild` migrate that PGlite directory automatically.

To use Postgres locally instead, put a connection string in `.env.local`:

```bash
DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DATABASE
# Optional alias; used preferentially by db:migrate when set.
# DATABASE_URL_UNPOOLED=postgres://USER:PASSWORD@HOST:5432/DATABASE
```

### Production (Vercel + Neon)

This project needs PostgreSQL on Vercel. Preview and production will not persist pages without it.

1. Open the Vercel project: [bitcoindonationpage](https://vercel.com/sacramentop/bitcoindonationpage/stores)
2. Install **Neon** from the Vercel Marketplace and connect it for Production, Preview, and Development (Preview must get its **own** Neon branch/database).
3. Confirm Vercel created:
   - `DATABASE_URL` — pooled runtime URL used by the app
   - `DATABASE_URL_UNPOOLED` — direct URL required by `npm run db:migrate` on Vercel (advisory locks are not reliable through PgBouncer)
4. Set `PRODUCTION_DATABASE_IDENTITY` to the production host/database fingerprint (`hostname/dbname`, no credentials) in **Preview and Production**. Preview migrate/runtime refuse connections whose identity matches this value. Neon pooled (`*-pooler.*`) and direct hosts are treated as the same identity. Preview builds fail closed until this variable is set.
5. Add `NEXT_PUBLIC_APP_URL` for Production and Preview, for example `https://bitcoindonationpage.vercel.app`.
6. Add `CRON_SECRET` (a long random value) for Production and Preview. Vercel Cron calls `/api/cron/cleanup-pages` and `/api/cron/recheck-link-verifications` daily with `Authorization: Bearer <CRON_SECRET>`. Without this secret, cron requests fail closed.
7. Optional: add `GITHUB_TOKEN` (fine-grained or classic, public-read is enough) so GitHub profile link verification can use higher API rate limits. Without it, unauthenticated limits apply.
8. Optional: `DATABASE_POOL_MAX` (positive integer, default `1`) for the per-instance Postgres pool. Keep `1` until connection-budget measurements justify raising it (candidate: `3`).
9. Redeploy. `prebuild` runs `db:migrate`; migration failure fails the deployment.

CLI equivalent after `vercel login` and `vercel link`:

```bash
npx vercel integration add neon --name bitcoindonationpage-db -e production -e preview -e development
npx vercel env add NEXT_PUBLIC_APP_URL
npx vercel env add CRON_SECRET
npx vercel env add PRODUCTION_DATABASE_IDENTITY
npx vercel env pull .env.local
```

### Self-hosted

1. Provision PostgreSQL and set `DATABASE_URL` (and a direct URL as `DATABASE_URL_UNPOOLED` if you use a pooler).
2. Run `npm run db:migrate` before starting the app or promoting a release that needs new schema.
3. Start the app (`npm start`). Missing or mismatched migrations produce an actionable error — the app will not auto-migrate on a visitor request.
4. Application rollback does not undo migrations. Recover forward with a compatible migration or restore the database from backup.

### Pooling follow-up

Making `DATABASE_POOL_MAX` configurable is separate from choosing the production default. Provider limits, pooled vs unpooled endpoints, and `1` vs `3` measurements remain open work under #134 (do not close #134 until that follow-up is done).

### Page lifecycle cleanup

Donation pages require explicit payment-details confirmation every 12 months. Unconfirmed pages become inactive, then eligible for permanent deletion after 18 months. The daily Vercel Cron job at `/api/cron/cleanup-pages` (see `vercel.json`) performs that deletion. Configure `CRON_SECRET` as above before relying on automatic cleanup.

### Link verification (GitHub + domain)

Creators can optionally verify links from Manage. Verification is per-link and never becomes a page-wide “Verified” badge.

- **GitHub:** personal profile URLs only. Add the donation page URL to GitHub’s **Website** field or a **Link to social profile** slot, then Check now. (A proof token in a public gist / bio / profile README still works as a fallback.)
- **Domain:** custom website URLs. Publish a page-specific proof token as a DNS TXT record at `_bitcoindonationpage.<hostname>` **or** in `https://<hostname>/.well-known/bitcoindonationpage.txt`, then Check now.

The public page shows a precise per-link badge (for example “GitHub account connected: @user” or “Domain control verified: example.org”). A daily cron re-checks proofs and drops badges when the proof disappears.

### Bot protection (application BotID)

`POST /api/pages` and `POST /api/visit` run Vercel **BotID** in application code (`checkBotId` / `initBotId`). That is separate from Firewall managed rules such as **Bot Protection** and **AI Bots**. Turning those dashboard toggles off does **not** disable publish/visit checks.

| Goal | What to do |
| --- | --- |
| Block automated clients (default) | Leave `BOTID_DISABLED` unset (and leave `NEXT_PUBLIC_BOTID_DISABLED` unset). |
| Allow agents for testing | Set `BOTID_DISABLED=1` (and ideally `NEXT_PUBLIC_BOTID_DISABLED=1`), then redeploy. Prefer Preview over Production. |
| Keep protection on, but let one test harness through | Set `BOTID_BYPASS_SECRET` and send header `x-botid-bypass: <secret>`. |

Application-level rate limits remain configurable through environment variables. Optional WAF rate limits in the Vercel Firewall are an additional layer, not a substitute for BotID.

## Admin moderation

`/admin` is a private moderation area for the site operator. It is separate from page Edit Keys and is disabled unless `ADMIN_PASSWORD` is set.

```bash
ADMIN_PASSWORD=a-long-random-secret
```

Treat this as a high-entropy secret. The admin area lists donation pages, can search by slug, title, or payment information, and can deactivate or reactivate hosting. Deactivation does not delete page data, does not expose Edit Keys, and has no effect on the recipient's wallet or Bitcoin funds. Public donation pages include a **Report this page** link; submissions appear under `/admin/reports`.

## Export / Embed

Creators signed in with an Edit Key can open **Export** on `/manage`. Export asks where the page will be published and recommends a format:

- **Snapshot** (web component): payment configuration is embedded in the snippet; an immutable, version-pinned renderer is loaded from `/embed/vX.Y.Z.js`. Editing the hosted page does not update an existing snapshot — generate new code and replace it.
- **Live** (iframe): points at `/<publicCode>/<slug>/embed`, which can be framed. Later edits to the donation page show up in the iframe. The public page at `/<publicCode>/<slug>` stays protected from framing.
- **Link / badge**: a public page URL, an HTML badge, or Markdown for README files. Use this where scripts and iframes are stripped, including email.
- **QR codes & payment details**: export each enabled payment method as a scannable QR (PNG/SVG/clipboard image) plus copyable payment strings. BOLT 12 QRs always encode the offer; BIP47 QRs always encode the payment code. Generation stays in the browser.

Platform recommendations live in `lib/embed/platforms.ts`. Renderer versions are never overwritten; bump `EMBED_RENDERER_VERSION` in `lib/embed/version.ts`, add the filename to `PUBLISHED_EMBED_FILES`, and run `npm run embed:build` to publish a new file. Only those shipped files are cached as immutable. A missing `/embed/*.js` response is `Cache-Control: no-store`.

```bash
npm run embed:build
```

## Tests

```bash
npm test
```

## License

This project is licensed under the [MIT License](LICENSE).

[![Bitcoin donations](https://bitcoindonationpage-git-cursor-platform-firs-c9e1fd-sacramentop.vercel.app/badges/donate.svg)](https://bitcoindonationpage-git-cursor-platform-firs-c9e1fd-sacramentop.vercel.app/psacramento)
