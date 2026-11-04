import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "vitest";
import { getDb, resetDbCacheForTests } from "@/lib/db";
import { verifyExistingSchema } from "@/lib/db/adopt";
import { checksumOf } from "@/lib/db/checksum";
import { migratePglite, runMigrations } from "@/lib/db/migrate";
import {
  DATA_BACKFILL_CHECKSUM_MATERIAL,
  getMigrations,
} from "@/lib/db/migrations/registry";
import { assertMigrationSequenceReady } from "@/lib/db/readiness";
import { SCHEMA_SQL } from "@/lib/db/sql";
import { prepareTestDatabase } from "@/lib/db/test-setup";

const dirs: string[] = [];

function tempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  resetDbCacheForTests();
  delete process.env.DATABASE_URL;
  delete process.env.DATABASE_URL_UNPOOLED;
  while (dirs.length) {
    const dir = dirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("PGlite migrations", () => {
  it("fresh install applies baseline + data backfill and is idempotent", async () => {
    process.env.PGLITE_DATA_DIR = tempDir("bdp-mig-fresh-");
    const first = await runMigrations();
    expect(first.applied).toEqual(["0001_baseline", "0002_data_backfill"]);
    expect(first.adoptedBaseline).toBe(false);

    const second = await runMigrations();
    expect(second.applied).toEqual([]);
    expect(second.alreadyApplied).toEqual([
      "0001_baseline",
      "0002_data_backfill",
    ]);

    resetDbCacheForTests();
    const db = await getDb();
    expect(db).toBeTruthy();
  });

  it("adopts an existing historically bootstrapped database without resetting accents", async () => {
    const client = new PGlite();
    await client.exec(SCHEMA_SQL);
    await client.exec(`
      INSERT INTO pages (
        id, slug, title, intro, links, lightning_address,
        edit_key_verifier, hallmark_identity, public_code, accent_color,
        created_at, updated_at
      ) VALUES (
        'p1', 'slug', 'Title', 'Intro', '[]'::jsonb, 'a@b.example',
        'verifier', 'hallmark', 'abcdef', 'orange',
        now(), now()
      );
    `);

    const { drizzle } = await import("drizzle-orm/pglite");
    const { schema } = await import("@/lib/db/schema");
    const db = drizzle(client, { schema });

    const result = await migratePglite(client, {
      drizzleDb: db as never,
    });
    expect(result.adoptedBaseline).toBe(true);
    expect(result.applied).toEqual(["0001_baseline", "0002_data_backfill"]);

    const accent = await client.query<{ accent_color: string }>(
      `SELECT accent_color FROM pages WHERE id = 'p1'`
    );
    expect(accent.rows[0]?.accent_color).toBe("orange");

    const verification = await verifyExistingSchema({
      query: async <T extends Record<string, unknown>>(
        sql: string,
        params: unknown[] = []
      ) => {
        const res = await client.query(sql, params);
        return { rows: res.rows as T[] };
      },
    });
    expect(verification.ok).toBe(true);
  });

  it("rejects checksum changes to already-applied migrations", async () => {
    process.env.PGLITE_DATA_DIR = tempDir("bdp-mig-checksum-");
    await runMigrations();

    const client = new PGlite(process.env.PGLITE_DATA_DIR);
    await client.exec(
      `UPDATE schema_migrations SET checksum = 'deadbeef' WHERE id = '0001_baseline'`
    );
    await client.close?.();

    await expect(runMigrations()).rejects.toThrow(/checksum mismatch/i);
  });

  it("getDb refuses to serve before migrations and does not create tables", async () => {
    process.env.PGLITE_DATA_DIR = tempDir("bdp-mig-noready-");
    resetDbCacheForTests();
    await expect(getDb()).rejects.toThrow(/not ready|db:migrate/i);

    const client = new PGlite(process.env.PGLITE_DATA_DIR);
    const pages = await client.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM information_schema.tables
         WHERE table_schema = 'public' AND table_name = 'pages'
       ) AS exists`
    );
    expect(pages.rows[0]?.exists).toBe(false);
    await client.close?.();
  });

  it("readiness requires the full migration sequence", () => {
    const migrations = getMigrations();
    expect(() =>
      assertMigrationSequenceReady([
        { id: migrations[0]!.id, checksum: migrations[0]!.checksum },
      ])
    ).toThrow(/missing migration 0002_data_backfill/);

    expect(() =>
      assertMigrationSequenceReady(
        migrations.map((m) => ({ id: m.id, checksum: m.checksum }))
      )
    ).not.toThrow();
  });

  it("freezes the TypeScript backfill checksum material", () => {
    expect(checksumOf(DATA_BACKFILL_CHECKSUM_MATERIAL)).toBe(
      getMigrations().find((m) => m.id === "0002_data_backfill")?.checksum
    );
  });

  it("prepareTestDatabase leaves getDb usable", async () => {
    process.env.PGLITE_DATA_DIR = tempDir("bdp-mig-prepare-");
    await prepareTestDatabase();
    const db = await getDb();
    expect(db).toBeTruthy();
  });
});
