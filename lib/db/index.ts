import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { shouldUseSsl } from "@/lib/db/connection-url";
import { parseDatabasePoolMax } from "@/lib/db/pool";
import { assertPreviewNotProductionDatabase } from "@/lib/db/preview-isolation";
import { assertMigrationSequenceReady } from "@/lib/db/readiness";
import { schema } from "@/lib/db/schema";

type AppDb = ReturnType<typeof drizzlePg<typeof schema>>;

type SqlClient = {
  end: (options?: { timeout?: number }) => Promise<void>;
  unsafe: (query: string, params?: unknown[]) => Promise<unknown>;
};

declare global {
  var __bdpDb: AppDb | undefined;
  var __bdpDbReady: Promise<AppDb> | undefined;
  var __bdpSqlClient: SqlClient | undefined;
  var __bdpMigrationsReady: boolean | undefined;
}

async function verifyReady(client: SqlClient): Promise<void> {
  if (globalThis.__bdpMigrationsReady) return;
  const rows = (await client.unsafe(
    `SELECT id, checksum FROM schema_migrations ORDER BY id ASC`
  )) as Array<{ id: string; checksum: string }>;
  assertMigrationSequenceReady(rows ?? []);
  globalThis.__bdpMigrationsReady = true;
}

async function createPostgresDb(url: string): Promise<AppDb> {
  assertPreviewNotProductionDatabase(url);

  const postgres = (await import("postgres")).default;
  const poolMax = parseDatabasePoolMax();
  const client = postgres(url, {
    max: poolMax,
    ssl: shouldUseSsl(url) ? "require" : false,
    // Neon pooled (PgBouncer) connections do not support prepared statements.
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  try {
    await verifyReady(client as unknown as SqlClient);
    const db = drizzlePg(client, { schema });
    globalThis.__bdpSqlClient = client as unknown as SqlClient;
    return db;
  } catch (error) {
    await client.end({ timeout: 5 }).catch(() => undefined);
    throw error;
  }
}

async function createPgliteDb(): Promise<AppDb> {
  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL is required on Vercel.");
  }
  const { mkdirSync } = await import("node:fs");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dataDir = process.env.PGLITE_DATA_DIR || ".data/pglite";
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);

  try {
    const result = await client.query(
      `SELECT id, checksum FROM schema_migrations ORDER BY id ASC`
    );
    assertMigrationSequenceReady(
      result.rows as Array<{ id: string; checksum: string }>
    );
    globalThis.__bdpMigrationsReady = true;
  } catch (error) {
    await client.close?.().catch(() => undefined);
    if (
      error instanceof Error &&
      /schema_migrations|does not exist|relation/i.test(error.message)
    ) {
      throw new Error(
        "Database schema is not ready (schema_migrations missing). " +
          "Run `npm run db:migrate` before starting the app."
      );
    }
    throw error;
  }

  return drizzle(client, { schema }) as unknown as AppDb;
}

export function resetDbCacheForTests(): void {
  globalThis.__bdpDb = undefined;
  globalThis.__bdpDbReady = undefined;
  globalThis.__bdpSqlClient = undefined;
  globalThis.__bdpMigrationsReady = undefined;
}

/**
 * Returns the shared DB client. Does not run migrations, backfills, or seeds.
 * Call `npm run db:migrate` (or prepareTestDatabase in tests) first.
 */
export async function getDb(): Promise<AppDb> {
  if (globalThis.__bdpDb) return globalThis.__bdpDb;
  if (!globalThis.__bdpDbReady) {
    globalThis.__bdpDbReady = (async () => {
      try {
        const url = process.env.DATABASE_URL;
        const db = url ? await createPostgresDb(url) : await createPgliteDb();
        globalThis.__bdpDb = db;
        return db;
      } catch (error) {
        globalThis.__bdpDb = undefined;
        globalThis.__bdpDbReady = undefined;
        globalThis.__bdpSqlClient = undefined;
        globalThis.__bdpMigrationsReady = undefined;
        throw error;
      }
    })();
  }
  return globalThis.__bdpDbReady;
}
