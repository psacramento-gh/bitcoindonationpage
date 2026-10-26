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

  it("migrates a legacy external link into the links jsonb column", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, external_url, external_link_label,
        lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-2', 'with-link', 'With link', 'Intro',
        'https://github.com/alice', 'GitHub',
        'a@b.example', 'verifier-2', 'hallmark-2', now(), now()
      );
    `);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{
      links: unknown;
      external_url: string | null;
      external_link_label: string | null;
    }>(
      "SELECT links, external_url, external_link_label FROM pages WHERE id = 'page-2'"
    );
    expect(result.rows[0]?.links).toEqual([
      { label: "GitHub", url: "https://github.com/alice" },
    ]);
    expect(result.rows[0]?.external_url).toBeNull();
    expect(result.rows[0]?.external_link_label).toBeNull();
  });

  it("does not restore a deleted link when schema bootstrap runs again", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, external_url, external_link_label,
        lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-3', 'cleared-link', 'Cleared', 'Intro',
        'https://github.com/alice', 'GitHub',
        'a@b.example', 'verifier-3', 'hallmark-3', now(), now()
      );
    `);
    await client.exec(SCHEMA_SQL);
    await client.exec(`UPDATE pages SET links = '[]'::jsonb WHERE id = 'page-3'`);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{
      links: unknown;
      external_url: string | null;
      external_link_label: string | null;
    }>(
      "SELECT links, external_url, external_link_label FROM pages WHERE id = 'page-3'"
    );
    expect(result.rows[0]?.links).toEqual([]);
    expect(result.rows[0]?.external_url).toBeNull();
    expect(result.rows[0]?.external_link_label).toBeNull();
  });

  it("adds bolt12_bip353_address to an existing pages table", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'pages' AND column_name = 'bolt12_bip353_address'`
    );
    expect(result.rows[0]?.column_name).toBe("bolt12_bip353_address");
  });

  it("adds bip47_paynym to an existing pages table", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'pages' AND column_name = 'bip47_paynym'`
    );
    expect(result.rows[0]?.column_name).toBe("bip47_paynym");
  });

  it("adds show_payment_method_details defaulting to true on existing pages", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-details', 'details', 'Details', 'Intro',
        'a@b.example', 'verifier-details', 'hallmark-details', now(), now()
      );
    `);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ show_payment_method_details: boolean }>(
      "SELECT show_payment_method_details FROM pages WHERE id = 'page-details'"
    );
    expect(result.rows[0]?.show_payment_method_details).toBe(true);
  });

  it("creates page_reports for abuse submissions", async () => {
    const client = new PGlite();
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables
       WHERE table_name = 'page_reports'`
    );
    expect(result.rows[0]?.table_name).toBe("page_reports");
    const columns = await client.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'page_reports'
         AND column_name IN ('page_public_code', 'page_slug', 'page_title')
       ORDER BY column_name`
    );
    expect(columns.rows.map((row) => row.column_name)).toEqual([
      "page_public_code",
      "page_slug",
      "page_title",
    ]);
  });

  it("migrates legacy page_reports cascade deletes to retain snapshots", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(SCHEMA_SQL);
    await client.exec(`
      DROP TABLE page_reports;
      CREATE TABLE page_reports (
        id text PRIMARY KEY,
        page_id text NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
        reason text NOT NULL,
        description text NOT NULL,
        reporter_email text,
        identity_proof_url text,
        status text NOT NULL DEFAULT 'open',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      INSERT INTO pages (
        id, slug, title, intro, lightning_address, edit_key_verifier, hallmark_identity,
        public_code, created_at, updated_at
      ) VALUES (
        'page-report-legacy', 'helpcats', 'Help the cats', 'Intro', 'a@b.example',
        'verifier-report', 'hallmark', 'abc123', now(), now()
      );
      INSERT INTO page_reports (id, page_id, reason, description, status)
      VALUES ('report-1', 'page-report-legacy', 'scam_fraud', 'Evidence here', 'open');
    `);
    await client.exec(SCHEMA_SQL);
    await client.exec(`DELETE FROM pages WHERE id = 'page-report-legacy'`);
    const retained = await client.query<{
      page_id: string | null;
      page_public_code: string;
      page_title: string;
      description: string;
    }>(
      `SELECT page_id, page_public_code, page_title, description
       FROM page_reports WHERE id = 'report-1'`
    );
    expect(retained.rows).toHaveLength(1);
    expect(retained.rows[0]?.page_id).toBeNull();
    expect(retained.rows[0]?.page_public_code).toBe("abc123");
    expect(retained.rows[0]?.page_title).toBe("Help the cats");
    expect(retained.rows[0]?.description).toBe("Evidence here");
  });

  it("adds terms acceptance columns to an existing pages table", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(SCHEMA_SQL);
    const result = await client.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'pages'
         AND column_name IN ('terms_accepted_at', 'terms_version')
       ORDER BY column_name`
    );
    expect(result.rows.map((row) => row.column_name)).toEqual([
      "terms_accepted_at",
      "terms_version",
    ]);
  });

  it("adds public_code and legacy_slug and drops slug uniqueness", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`CREATE UNIQUE INDEX pages_slug_unique ON pages (slug)`);
    await client.exec(SCHEMA_SQL);
    const columns = await client.query<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'pages' AND column_name IN ('public_code', 'legacy_slug')
       ORDER BY column_name`
    );
    expect(columns.rows.map((row) => row.column_name)).toEqual([
      "legacy_slug",
      "public_code",
    ]);
    const indexes = await client.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'pages'`
    );
    const names = indexes.rows.map((row) => row.indexname);
    expect(names).toContain("pages_public_code_unique");
    expect(names).toContain("pages_legacy_slug_unique");
    expect(names).not.toContain("pages_slug_unique");
  });

  it("backfills lifecycle deadlines without fabricating confirmation timestamps", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-life', 'legacy-life', 'Legacy', 'Intro', 'a@b.example', 'verifier-life', 'hallmark-life', now(), now()
      );
    `);
    await client.exec(SCHEMA_SQL);
    const first = await client.query<{
      payment_details_confirmed_at: string | null;
      confirmation_due_at: string | null;
      delete_after_at: string | null;
    }>(
      `SELECT payment_details_confirmed_at, confirmation_due_at, delete_after_at
       FROM pages WHERE id = 'page-life'`
    );
    expect(first.rows[0]?.payment_details_confirmed_at).toBeNull();
    expect(first.rows[0]?.confirmation_due_at).toBeTruthy();
    expect(first.rows[0]?.delete_after_at).toBeTruthy();

    const dueBefore = first.rows[0]?.confirmation_due_at;
    const deleteBefore = first.rows[0]?.delete_after_at;
    await client.exec(SCHEMA_SQL);
    const second = await client.query<{
      payment_details_confirmed_at: string | null;
      confirmation_due_at: string | null;
      delete_after_at: string | null;
    }>(
      `SELECT payment_details_confirmed_at, confirmation_due_at, delete_after_at
       FROM pages WHERE id = 'page-life'`
    );
    expect(second.rows[0]?.payment_details_confirmed_at).toBeNull();
    expect(String(second.rows[0]?.confirmation_due_at)).toBe(String(dueBefore));
    expect(String(second.rows[0]?.delete_after_at)).toBe(String(deleteBefore));

    const indexes = await client.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'pages'`
    );
    const names = indexes.rows.map((row) => row.indexname);
    expect(names).toContain("pages_confirmation_due_at_idx");
    expect(names).toContain("pages_delete_after_at_idx");
  });

  it("resets page accents to blue once and leaves later choices intact", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, lightning_address, edit_key_verifier, hallmark_identity, created_at, updated_at
      ) VALUES (
        'page-accent', 'accent-page', 'Accent', 'Intro', 'a@b.example', 'verifier-accent', 'hallmark-accent', now(), now()
      );
      ALTER TABLE pages ADD COLUMN IF NOT EXISTS accent_color text NOT NULL DEFAULT 'orange';
      UPDATE pages SET accent_color = 'teal' WHERE id = 'page-accent';
    `);
    await client.exec(SCHEMA_SQL);
    const afterFirst = await client.query<{ accent_color: string }>(
      "SELECT accent_color FROM pages WHERE id = 'page-accent'"
    );
    expect(afterFirst.rows[0]?.accent_color).toBe("blue");

    await client.exec(`UPDATE pages SET accent_color = 'rose' WHERE id = 'page-accent'`);
    await client.exec(SCHEMA_SQL);
    const afterSecond = await client.query<{ accent_color: string }>(
      "SELECT accent_color FROM pages WHERE id = 'page-accent'"
    );
    expect(afterSecond.rows[0]?.accent_color).toBe("rose");
  });

  it("creates link_verifications for GitHub proof-token checks", async () => {
    const client = new PGlite();
    await client.exec(LEGACY_PAGES_SQL);
    await client.exec(SCHEMA_SQL);
    const tables = await client.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables
       WHERE table_name = 'link_verifications'`
    );
    expect(tables.rows[0]?.table_name).toBe("link_verifications");
    const indexes = await client.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'link_verifications'`
    );
    const names = indexes.rows.map((row) => row.indexname);
    expect(names).toContain("link_verifications_page_provider_url_unique");
  });
});
