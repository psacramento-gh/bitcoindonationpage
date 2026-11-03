import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  MIGRATION_ADVISORY_LOCK_KEY,
  migratePostgres,
} from "@/lib/db/migrate";
import { getMigrations } from "@/lib/db/migrations/registry";
import { parseDatabasePoolMax } from "@/lib/db/pool";
import { assertPreviewNotProductionDatabase } from "@/lib/db/preview-isolation";
import { SCHEMA_SQL } from "@/lib/db/sql";

const TEST_URL =
  process.env.MIGRATE_POSTGRES_URL ||
  "postgres://bdp:bdp@127.0.0.1:5432/bdp_migrate_pg";

async function resetDatabase(url: string): Promise<void> {
  const sql = postgres(url, { max: 1, prepare: false });
  try {
    await sql.unsafe("DROP SCHEMA public CASCADE");
    await sql.unsafe("CREATE SCHEMA public");
  } finally {
    await sql.end({ timeout: 5 });
  }
}

async function databaseAvailable(url: string): Promise<boolean> {
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 3 });
  try {
    await sql`SELECT 1`;
    return true;
  } catch {
    return false;
  } finally {
    await sql.end({ timeout: 5 }).catch(() => undefined);
  }
}

describe("PostgreSQL migrations", () => {
  let available = false;

  beforeAll(async () => {
    process.env.MIGRATE_LOCK_WAIT_MS = "1500";
    available = await databaseAvailable(TEST_URL);
    if (!available) {
      try {
        const admin = postgres("postgres://bdp:bdp@127.0.0.1:5432/postgres", {
          max: 1,
          prepare: false,
          connect_timeout: 3,
        });
        try {
          await admin.unsafe(`CREATE DATABASE bdp_migrate_pg`);
        } catch {
          // exists or cannot create
        } finally {
          await admin.end({ timeout: 5 });
        }
        available = await databaseAvailable(TEST_URL);
      } catch {
        available = false;
      }
    }
    if (!available) {
      console.warn(
        `Skipping PostgreSQL migration tests; could not connect to ${TEST_URL}`
      );
    }
  });

  afterAll(async () => {
    delete process.env.MIGRATE_LOCK_WAIT_MS;
    if (!available) return;
    await resetDatabase(TEST_URL).catch(() => undefined);
  });

  it("serializes concurrent runners with a session advisory lock", async () => {
    if (!available) return;
    await resetDatabase(TEST_URL);

    const holder = postgres(TEST_URL, { max: 1, prepare: false });
    await holder.unsafe(
      `SELECT pg_advisory_lock(${MIGRATION_ADVISORY_LOCK_KEY})`
    );

    const blocked = migratePostgres(TEST_URL);
    await expect(blocked).rejects.toThrow(/timed out/i);

    await holder.unsafe(
      `SELECT pg_advisory_unlock(${MIGRATION_ADVISORY_LOCK_KEY})`
    );
    await holder.end({ timeout: 5 });

    const result = await migratePostgres(TEST_URL);
    expect(result.applied).toEqual(["0001_baseline", "0002_data_backfill"]);

    const again = await migratePostgres(TEST_URL);
    expect(again.applied).toEqual([]);
    expect(again.alreadyApplied).toEqual([
      "0001_baseline",
      "0002_data_backfill",
    ]);
  }, 20_000);

  it("adopts an existing SCHEMA_SQL database without resetting accent colors", async () => {
    if (!available) return;
    await resetDatabase(TEST_URL);

    const sql = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      for (const statement of SCHEMA_SQL.split(";")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => `${part};`)) {
        await sql.unsafe(statement);
      }
      await sql.unsafe(`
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
    } finally {
      await sql.end({ timeout: 5 });
    }

    const result = await migratePostgres(TEST_URL);
    expect(result.adoptedBaseline).toBe(true);

    const check = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      const rows = await check.unsafe(
        `SELECT accent_color FROM pages WHERE id = 'p1'`
      );
      expect(rows[0].accent_color).toBe("orange");
    } finally {
      await check.end({ timeout: 5 });
    }
  });

  it("rejects edited historical migration checksums", async () => {
    if (!available) return;
    await resetDatabase(TEST_URL);
    await migratePostgres(TEST_URL);

    const sql = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      await sql.unsafe(
        `UPDATE schema_migrations SET checksum = '0000000000000000000000000000000000000000000000000000000000000000' WHERE id = '0002_data_backfill'`
      );
    } finally {
      await sql.end({ timeout: 5 });
    }

    await expect(migratePostgres(TEST_URL)).rejects.toThrow(/checksum mismatch/i);
  });

  it("does not record a failed TypeScript migration in the ledger", async () => {
    if (!available) return;
    await resetDatabase(TEST_URL);
    await migratePostgres(TEST_URL);

    const sql = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      await sql.unsafe(
        `DELETE FROM schema_migrations WHERE id = '0002_data_backfill'`
      );
      await sql.unsafe(`DROP TABLE legal_documents`);
    } finally {
      await sql.end({ timeout: 5 });
    }

    await expect(migratePostgres(TEST_URL)).rejects.toThrow();

    const verify = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      const rows = await verify.unsafe(
        `SELECT id FROM schema_migrations ORDER BY id`
      );
      expect(
        (rows as unknown as Array<{ id: string }>).map((row) => row.id)
      ).toEqual(["0001_baseline"]);
    } finally {
      await verify.end({ timeout: 5 });
    }
  });

  it("keeps prior-app tables queryable after migrate (backward compatible)", async () => {
    if (!available) return;
    await resetDatabase(TEST_URL);
    await migratePostgres(TEST_URL);

    const sql = postgres(TEST_URL, { max: 1, prepare: false });
    try {
      const pages = await sql.unsafe(
        `SELECT column_name FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'pages'
           AND column_name IN ('public_code', 'accent_color', 'status')`
      );
      expect(pages.length).toBe(3);
      const legal = await sql.unsafe(
        `SELECT kind, version FROM legal_documents ORDER BY kind, version`
      );
      expect(legal.length).toBeGreaterThanOrEqual(4);
    } finally {
      await sql.end({ timeout: 5 });
    }
  });
});

describe("preview isolation and pool parsing", () => {
  it("refuses preview connections that match production identity", () => {
    expect(() =>
      assertPreviewNotProductionDatabase("postgres://u:p@db.example/app", {
        VERCEL_ENV: "preview",
        PRODUCTION_DATABASE_IDENTITY: "db.example/app",
      })
    ).toThrow(/refused/i);
  });

  it("refuses preview pooled Neon URLs that match a direct production identity", () => {
    expect(() =>
      assertPreviewNotProductionDatabase(
        "postgres://u:p@ep-prod-pooler.us-east-1.aws.neon.tech/neondb",
        {
          VERCEL_ENV: "preview",
          PRODUCTION_DATABASE_IDENTITY:
            "ep-prod.us-east-1.aws.neon.tech/neondb",
        }
      )
    ).toThrow(/refused/i);
  });

  it("allows preview connections that differ from production identity", () => {
    expect(() =>
      assertPreviewNotProductionDatabase("postgres://u:p@preview.example/app", {
        VERCEL_ENV: "preview",
        PRODUCTION_DATABASE_IDENTITY: "db.example/app",
      })
    ).not.toThrow();
  });

  it("requires PRODUCTION_DATABASE_IDENTITY in preview", () => {
    expect(() =>
      assertPreviewNotProductionDatabase("postgres://u:p@preview.example/app", {
        VERCEL_ENV: "preview",
      })
    ).toThrow(/PRODUCTION_DATABASE_IDENTITY/);
  });

  it("parses DATABASE_POOL_MAX with default 1", () => {
    expect(parseDatabasePoolMax(undefined)).toBe(1);
    expect(parseDatabasePoolMax("3")).toBe(3);
    expect(() => parseDatabasePoolMax("0")).toThrow(/positive integer/);
    expect(() => parseDatabasePoolMax("1.5")).toThrow(/positive integer/);
  });

  it("exposes frozen migration ids", () => {
    expect(getMigrations().map((m) => m.id)).toEqual([
      "0001_baseline",
      "0002_data_backfill",
    ]);
  });
});
