import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { backfillPublicCodes } from "@/lib/db/backfill-public-codes";
import { schema } from "@/lib/db/schema";
import { SCHEMA_SQL } from "@/lib/db/sql";
import { ensureLegalDocumentsSeeded } from "@/lib/db/seed-legal";

type AppDb = ReturnType<typeof drizzlePg<typeof schema>>;

declare global {
  var __bdpDb: AppDb | undefined;
  var __bdpDbReady: Promise<AppDb> | undefined;
}

function shouldUseSsl(url: string): boolean {
  if (url.includes("localhost") || url.includes("127.0.0.1")) return false;
  return true;
}

function splitSql(sql: string): string[] {
  return sql
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `${part};`);
}

async function createPostgresDb(url: string) {
  const postgres = (await import("postgres")).default;
  const client = postgres(url, {
    max: 1,
    ssl: shouldUseSsl(url) ? "require" : false,
    // Neon pooled (PgBouncer) connections do not support prepared statements.
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  for (const statement of splitSql(SCHEMA_SQL)) {
    await client.unsafe(statement);
  }
  const db = drizzlePg(client, { schema });
  await backfillPublicCodes(db);
  await ensureLegalDocumentsSeeded(db);
  return db;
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
  await client.exec(SCHEMA_SQL);
  const db = drizzle(client, { schema }) as unknown as AppDb;
  await backfillPublicCodes(db);
  await ensureLegalDocumentsSeeded(db);
  return db;
}

export function resetDbCacheForTests(): void {
  globalThis.__bdpDb = undefined;
  globalThis.__bdpDbReady = undefined;
}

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
        throw error;
      }
    })();
  }
  return globalThis.__bdpDbReady;
}
