# Bitcoin Donation Page

A simple way to create a privacy-conscious Bitcoin donation page without an account.

Users provide at least one of: a Lightning Address, BOLT 12 (via a BIP 353 human-readable address or a raw offer), Silent Payments, or BIP47 payment information. The service generates a shareable page with payment strings and QR codes. Payments always go directly to the recipient wallet. The platform never tracks donations. Pages are controlled through a secure, non-recoverable Edit Key.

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

`POST /api/pages`, `POST /api/visit`, `POST /api/reports`, and `POST /api/admin/login` run Vercel **BotID** in application code (`checkBotId` / `initBotId`). Administrator login calls BotID only when the app is deployed on Vercel (`VERCEL=1`). A self-hosted server still requires the administrator password and the database rate limit. BotID is separate from Firewall managed rules such as **Bot Protection** and **AI Bots**. Turning those dashboard toggles off does **not** disable these checks.

| Goal | What to do |
| --- | --- |
| Block automated clients (default) | Leave `BOTID_DISABLED` unset (and leave `NEXT_PUBLIC_BOTID_DISABLED` unset). |
| Allow agents for testing | Set `BOTID_DISABLED=1` (and ideally `NEXT_PUBLIC_BOTID_DISABLED=1`), then redeploy. Prefer Preview over Production. |
| Keep protection on, but let one test harness through | Set `BOTID_BYPASS_SECRET` and send header `x-botid-bypass: <secret>`. |

`BOTID_DISABLED` and `BOTID_BYPASS_SECRET` skip BotID only. They do not skip the password check or the application rate limit. Leave both unset in Production.

BotID can reject unusual automated browsers. A normal desktop or phone browser is the expected way to sign in and to publish a page. The client integration lives in `instrumentation-client.ts` and attaches a token to those `fetch` calls.

### Rate limiting

Limits are counted in the application database on Vercel and on a self-hosted server. A Vercel Firewall rate limit is an additional layer. In the project Firewall, a separate rule for `POST /api/admin/login` (for example 20 requests per 15 minutes per IP) can sit in front of the application limit. Keep the application limit as well.

The address is taken only from infrastructure the deployment trusts:

- On Vercel, the platform headers are `x-vercel-forwarded-for`, then `x-real-ip`, then `x-forwarded-for`. Vercel overwrites them, so a visitor cannot pick a fresh limit by sending their own forwarding header.
- On a self-hosted server those headers are ignored unless `TRUSTED_PROXY_HOPS` is the number of reverse proxies (1–5) that append the connecting address to `X-Forwarded-For`. The limiter uses the address the proxy appended. Set this only when the app cannot be reached except through that proxy. Vercel does not need this variable.
- A missing or malformed address shares one bucket. Omitting the header does not open a new limit. If the deployment is not behind trusted infrastructure, every visitor shares that bucket.

IPv4 addresses are limited one address at a time. People behind the same NAT share a bucket.

IPv6 addresses are grouped by /64. Rotating the interface identifier, including privacy extensions, stays in the same bucket. People who share a /64 — a typical home network, and some mobile networks — also share that bucket, so one busy visitor can use up the limit for others on the same prefix.

Equivalent spellings share a bucket: uppercase, leading zeros, compressed and expanded IPv6, and IPv4-mapped IPv6 such as `::ffff:192.0.2.1` (stored as `192.0.2.1`).

Each reservation is a single database statement. A request is allowed only when that statement reserves a free slot. An expired window resets inside the same statement. The behavior is the same on PostgreSQL and on local PGlite.

The database stores a hash of the bucket and the normalized address, not the address itself. Set `RATE_LIMIT_HASH_KEY` to a random secret of at least 128 bits so the hash is keyed:

```bash
openssl rand -base64 32
```

That command prints 256 bits. In production, set the key. Without it, the app still stores a SHA-256 hash rather than the raw address, but an IPv4 hash can be reversed by trying every address. Rotating the key starts new windows. The daily cleanup cron deletes rate-limit rows whose window started more than 48 hours ago.

Defaults below apply when the matching environment variable is unset. Preview and Production are separate Vercel environments, so a shorter Preview window does not change Production. Do not lower the Production values.

| Action | Variable prefix | Default |
| --- | --- | --- |
| Create a page | `RATE_LIMIT_CREATE` | 5 per hour |
| Open the editor with an Edit Key | `RATE_LIMIT_VISIT` | 20 per 15 minutes |
| Edit, delete, or confirm a page | `RATE_LIMIT_MUTATE` | 30 per 15 minutes |
| BIP 353 resolve | `RATE_LIMIT_BIP353` | 30 per 15 minutes |
| PayNym resolve | `RATE_LIMIT_PAYNYM` | 30 per 15 minutes |
| Administrator login | `RATE_LIMIT_ADMIN` | 10 per 15 minutes |
| Link verification | `RATE_LIMIT_VERIFY` | 20 per 15 minutes |
| Report a page | `RATE_LIMIT_REPORT` | 5 per hour |

Each variable is `<PREFIX>_MAX` and `<PREFIX>_WINDOW_SECONDS`.

## Admin moderation

`/admin` is a private moderation area for the site operator. It is separate from page Edit Keys and is disabled unless `ADMIN_PASSWORD` is set.

Generate at least 128 bits of entropy. Do not choose a memorable password. This command prints 256 bits:

```bash
openssl rand -base64 32
```

Set that value as `ADMIN_PASSWORD`. The login route compares hashes and does not write the password or the session token to logs. Session tokens are stored only as hashes. On Vercel, BotID runs before the password is checked. The database rate limit still applies, including when the password is correct and the limit is already used up. The window opens again on its own when it expires.

The admin area lists donation pages, can search by slug, title, or payment information, and can deactivate or reactivate hosting. Deactivation does not delete page data, does not expose Edit Keys, and has no effect on the recipient's wallet or Bitcoin funds. Public donation pages include a **Report this page** link; submissions appear under `/admin/reports`.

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
