import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { schema } from "@/lib/db/schema";
import { SCHEMA_SQL } from "@/lib/db/sql";

type AppDb =
  | ReturnType<typeof drizzlePg<typeof schema>>
  | Awaited<ReturnType<typeof createPgliteDb>>;

declare global {
  var __bdpDb: AppDb | undefined;
  var __bdpDbReady: Promise<AppDb> | undefined;
  var __bdpPglite: Awaited<ReturnType<typeof createPgliteDb>> | undefined;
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
  });
  for (const statement of splitSql(SCHEMA_SQL)) {
    await client.unsafe(statement);
  }
  return drizzlePg(client, { schema });
}

async function createPgliteDb() {
  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL is required on Vercel.");
  }
  if (globalThis.__bdpPglite) return globalThis.__bdpPglite;
  const { mkdirSync } = await import("node:fs");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dataDir = process.env.PGLITE_DATA_DIR || ".data/pglite";
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  await client.exec(SCHEMA_SQL);
  const db = drizzle(client, { schema });
  globalThis.__bdpPglite = db;
  return db;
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
        globalThis.__bdpPglite = undefined;
        throw error;
      }
    })();
  }
  return globalThis.__bdpDbReady;
}
