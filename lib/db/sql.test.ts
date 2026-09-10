import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { SCHEMA_SQL } from "@/lib/db/sql";

const LEGACY_PAGES_SQL = `
CREATE TABLE pages (
  id text PRIMARY KEY,
  slug text NOT NULL,
  title text NOT NULL,
  intro text NOT NULL,
  external_url text,
  external_link_label text,
  lightning_address text NOT NULL,
  bolt12_offer text,
  silent_payment_address text,
  bip47_payment_code text,
  edit_key_verifier text NOT NULL,
  hallmark_identity text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
`;

describe("schema bootstrap", () => {
  it("adds moderation columns to an existing pages table before indexing status", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-1', 'legacy', 'Legacy', 'Intro', 'a@b.example', 'verifier', 'hallmark', now(), now()
      );
    `);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ status: string }>(
      "SELECT status FROM pages WHERE id = 'page-1'"
    );
    expect(result.rows[0]?.status).toBe("active");
  });
});
