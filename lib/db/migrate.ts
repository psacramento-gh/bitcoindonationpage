import { sql } from "drizzle-orm";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { appTablesExist, verifyExistingSchema } from "@/lib/db/adopt";
import { shouldUseSsl } from "@/lib/db/connection-url";
import {
  getMigrations,
  type MigrationDb,
  type RegisteredMigration,
} from "@/lib/db/migrations/registry";
import { assertPreviewNotProductionDatabase } from "@/lib/db/preview-isolation";
import { schema } from "@/lib/db/schema";

/** Fixed advisory lock key for schema migrations (stable across releases). */
export const MIGRATION_ADVISORY_LOCK_KEY = 834_201_134;

/** Bounded wait for acquiring the migration advisory lock. */
export const DEFAULT_MIGRATION_LOCK_WAIT_MS = 30_000;
const LOCK_POLL_MS = 250;

export function migrationLockWaitMs(
  env: NodeJS.ProcessEnv = process.env
): number {
  const raw = env.MIGRATE_LOCK_WAIT_MS?.trim();
  if (!raw) return DEFAULT_MIGRATION_LOCK_WAIT_MS;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 1) {
    throw new Error("MIGRATE_LOCK_WAIT_MS must be a positive number of ms");
  }
  return value;
}

/** @deprecated Prefer migrationLockWaitMs() — kept for test imports. */
export const MIGRATION_LOCK_WAIT_MS = DEFAULT_MIGRATION_LOCK_WAIT_MS;

export type MigrateResult = {
  applied: string[];
  alreadyApplied: string[];
  adoptedBaseline: boolean;
};

type PgSql = {
  begin: <T>(fn: (sql: PgSql) => Promise<T>) => Promise<T>;
  unsafe: (query: string, params?: unknown[]) => Promise<unknown>;
  end: (options?: { timeout?: number }) => Promise<void>;
  // tagged template
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<unknown>;
};

function splitSql(sql: string): string[] {
  return sql
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `${part};`);
}

async function ensureLedgerTable(executor: {
  unsafe: (q: string) => Promise<unknown>;
}): Promise<void> {
  await executor.unsafe(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

type LedgerRow = { id: string; checksum: string };

async function readLedger(executor: {
  unsafe: (q: string) => Promise<unknown>;
}): Promise<LedgerRow[]> {
  const rows = (await executor.unsafe(
    `SELECT id, checksum FROM schema_migrations ORDER BY id ASC`
  )) as LedgerRow[];
  return rows ?? [];
}

function assertChecksumsMatch(
  ledger: LedgerRow[],
  migrations: RegisteredMigration[]
): void {
  const byId = new Map(migrations.map((m) => [m.id, m]));
  for (const row of ledger) {
    const current = byId.get(row.id);
    if (!current) {
      throw new Error(
        `Unknown migration "${row.id}" is recorded in schema_migrations. ` +
          `Refusing to continue (ledger ahead of application or migration removed).`
      );
    }
    if (current.checksum !== row.checksum) {
      throw new Error(
        `Migration "${row.id}" checksum mismatch. Historical migrations are frozen; ` +
          `expected ${row.checksum}, got ${current.checksum}. ` +
          `Ship a new migration id instead of editing applied migrations.`
      );
    }
  }
}

async function acquireAdvisoryLock(client: PgSql): Promise<void> {
  const waitMs = migrationLockWaitMs();
  const deadline = Date.now() + waitMs;
  while (Date.now() < deadline) {
    const rows = (await client.unsafe(
      `SELECT pg_try_advisory_lock(${MIGRATION_ADVISORY_LOCK_KEY}) AS locked`
    )) as Array<{ locked: boolean }>;
    if (rows?.[0]?.locked) return;
    await new Promise((resolve) => setTimeout(resolve, LOCK_POLL_MS));
  }
  throw new Error(
    `Timed out after ${waitMs}ms waiting for migration advisory lock ` +
      `(key ${MIGRATION_ADVISORY_LOCK_KEY}). Another migrate may be running.`
  );
}

async function releaseAdvisoryLock(client: PgSql): Promise<void> {
  await client.unsafe(
    `SELECT pg_advisory_unlock(${MIGRATION_ADVISORY_LOCK_KEY})`
  );
}

function createPgExecutor(client: PgSql) {
  return {
    query: async <T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ) => {
      const rows = (await client.unsafe(sql, params)) as T[];
      return { rows: rows ?? [] };
    },
  };
}

async function applyBaselineFresh(
  client: PgSql,
  migration: RegisteredMigration
): Promise<void> {
  if (!migration.sql) throw new Error("Baseline migration missing SQL");
  await client.begin(async (tx) => {
    for (const statement of splitSql(migration.sql!)) {
      await tx.unsafe(statement);
    }
    await tx.unsafe(
      `INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)`,
      [migration.id, migration.checksum]
    );
  });
}

async function adoptBaseline(
  client: PgSql,
  migration: RegisteredMigration
): Promise<void> {
  const verification = await verifyExistingSchema(createPgExecutor(client));
  if (!verification.ok) {
    throw new Error(
      `Existing database failed schema adoption checks:\n- ${verification.problems.join(
        "\n- "
      )}\nRefusing to record baseline without repairing the schema explicitly.`
    );
  }
  await client.begin(async (tx) => {
    await tx.unsafe(
      `INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)`,
      [migration.id, migration.checksum]
    );
  });
}

async function applyTypescriptMigration(
  client: PgSql,
  migration: RegisteredMigration
): Promise<void> {
  if (!migration.apply) {
    throw new Error(`TypeScript migration ${migration.id} missing apply()`);
  }
  // Use Drizzle's transaction helper (same max:1 locked connection) so apply +
  // ledger insert commit together. Data steps are also idempotent under retry.
  const db = drizzlePg(client as never, { schema });
  await db.transaction(async (tx) => {
    await migration.apply!(tx as unknown as MigrationDb);
    await tx.execute(
      sql`INSERT INTO schema_migrations (id, checksum) VALUES (${migration.id}, ${migration.checksum})`
    );
  });
}

/**
 * Resolve the direct (unpooled) migrate URL.
 * On Vercel, DATABASE_URL_UNPOOLED is required — session advisory locks are
 * not reliable through pooled/PgBouncer endpoints.
 */
export function resolveMigrateDatabaseUrl(
  env: NodeJS.ProcessEnv = process.env
): string | null {
  const unpooled = env.DATABASE_URL_UNPOOLED?.trim();
  const pooled = env.DATABASE_URL?.trim();

  if (env.VERCEL) {
    if (!unpooled) {
      throw new Error(
        "DATABASE_URL_UNPOOLED is required to run migrations on Vercel. " +
          "Session-level advisory locks need a direct (non-pooled) Neon connection."
      );
    }
    return unpooled;
  }

  if (unpooled) return unpooled;
  if (pooled) return pooled;
  return null;
}

export async function migratePostgres(url: string): Promise<MigrateResult> {
  assertPreviewNotProductionDatabase(url);

  const postgres = (await import("postgres")).default;
  const client = postgres(url, {
    max: 1,
    ssl: shouldUseSsl(url) ? "require" : false,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => undefined,
  }) as unknown as PgSql;

  let lockHeld = false;
  try {
    await acquireAdvisoryLock(client);
    lockHeld = true;

    await ensureLedgerTable(client);
    const migrations = getMigrations();
    const ledger = await readLedger(client);
    assertChecksumsMatch(ledger, migrations);

    const appliedIds = new Set(ledger.map((row) => row.id));
    const applied: string[] = [];
    const alreadyApplied: string[] = [];
    let adoptedBaseline = false;

    for (const migration of migrations) {
      if (appliedIds.has(migration.id)) {
        alreadyApplied.push(migration.id);
        continue;
      }

      if (migration.kind === "baseline") {
        const exists = await appTablesExist(createPgExecutor(client));
        if (exists) {
          await adoptBaseline(client, migration);
          adoptedBaseline = true;
        } else {
          await applyBaselineFresh(client, migration);
        }
      } else {
        await applyTypescriptMigration(client, migration);
      }
      applied.push(migration.id);
    }

    return { applied, alreadyApplied, adoptedBaseline };
  } finally {
    try {
      if (lockHeld) await releaseAdvisoryLock(client);
    } finally {
      await client.end({ timeout: 5 });
    }
  }
}

type PgliteLike = {
  exec: (sql: string) => Promise<unknown>;
  query: (
    sql: string,
    params?: unknown[]
  ) => Promise<{ rows: Record<string, unknown>[] }>;
  close?: () => Promise<void>;
};

/**
 * Run migrations against PGlite (local/dev/tests). No advisory lock.
 * Refuses when VERCEL is set.
 */
export async function migratePglite(
  client: PgliteLike,
  options?: { drizzleDb?: MigrationDb }
): Promise<MigrateResult> {
  if (process.env.VERCEL) {
    throw new Error("PGlite migrations are not allowed on Vercel.");
  }

  await client.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  const migrations = getMigrations();
  const ledgerResult = await client.query(
    `SELECT id, checksum FROM schema_migrations ORDER BY id ASC`
  );
  const ledger = ledgerResult.rows as unknown as LedgerRow[];
  assertChecksumsMatch(ledger, migrations);

  const appliedIds = new Set(ledger.map((row) => row.id));
  const applied: string[] = [];
  const alreadyApplied: string[] = [];
  let adoptedBaseline = false;

  const executor = {
    query: async <T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ) => {
      const result = await client.query(sql, params);
      return { rows: result.rows as T[] };
    },
  };

  for (const migration of migrations) {
    if (appliedIds.has(migration.id)) {
      alreadyApplied.push(migration.id);
      continue;
    }

    if (migration.kind === "baseline") {
      const exists = await appTablesExist(executor);
      if (exists) {
        const verification = await verifyExistingSchema(executor);
        if (!verification.ok) {
          throw new Error(
            `Existing PGlite database failed schema adoption checks:\n- ${verification.problems.join(
              "\n- "
            )}`
          );
        }
        await client.query(
          `INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)`,
          [migration.id, migration.checksum]
        );
        adoptedBaseline = true;
      } else {
        if (!migration.sql) throw new Error("Baseline missing SQL");
        await client.exec("BEGIN");
        try {
          await client.exec(migration.sql);
          await client.query(
            `INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)`,
            [migration.id, migration.checksum]
          );
          await client.exec("COMMIT");
        } catch (error) {
          await client.exec("ROLLBACK").catch(() => undefined);
          throw error;
        }
      }
    } else {
      if (!migration.apply) throw new Error(`Missing apply for ${migration.id}`);
      if (!options?.drizzleDb) {
        throw new Error(
          "TypeScript migrations on PGlite require a drizzleDb instance"
        );
      }
      // Prefer a single transaction. Data steps are idempotent if retry is needed
      // after a nontransactional partial failure.
      await client.exec("BEGIN");
      try {
        await migration.apply(options.drizzleDb);
        await client.query(
          `INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)`,
          [migration.id, migration.checksum]
        );
        await client.exec("COMMIT");
      } catch (error) {
        await client.exec("ROLLBACK").catch(() => undefined);
        throw error;
      }
    }
    applied.push(migration.id);
  }

  return { applied, alreadyApplied, adoptedBaseline };
}

export async function runMigrations(
  env: NodeJS.ProcessEnv = process.env
): Promise<MigrateResult> {
  const url = resolveMigrateDatabaseUrl(env);
  if (url) {
    return migratePostgres(url);
  }

  if (env.VERCEL) {
    throw new Error("DATABASE_URL_UNPOOLED is required on Vercel.");
  }

  const { mkdirSync } = await import("node:fs");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dataDir = env.PGLITE_DATA_DIR || ".data/pglite";
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema }) as unknown as MigrationDb;
  try {
    return await migratePglite(client, { drizzleDb: db });
  } finally {
    await client.close?.();
  }
}
