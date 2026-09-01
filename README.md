# Bitcoin Donation Page

A simple way to create a privacy-conscious Bitcoin donation page without an account.

Users provide a Lightning Address and optionally BOLT 12, Silent Payments, or BIP47 payment information. The service generates a shareable page with payment strings and QR codes. Payments always go directly to the recipient wallet. The platform never tracks donations. Pages are controlled through a secure, non-recoverable Edit Key.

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

Without `DATABASE_URL`, the app stores data in a local PGlite database under `.data/pglite`.

## Production

Set `DATABASE_URL` to a PostgreSQL-compatible database (Neon or Vercel Marketplace Postgres recommended) and `NEXT_PUBLIC_APP_URL` to the public origin.

Protect write routes with Vercel WAF rate limits and BotID Deep Analysis in the project Firewall settings. Application-level rate limits are also configurable through environment variables.

## Tests

```bash
npm test
```
