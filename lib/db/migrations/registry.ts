import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checksumOf } from "@/lib/db/checksum";
import { backfillPublicCodes } from "@/lib/db/backfill-public-codes";
import { ensureLegalDocumentsSeeded } from "@/lib/db/seed-legal";

export type MigrationDb = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select: (...args: any[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  update: (...args: any[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  insert: (...args: any[]) => any;
};

export type RegisteredMigration = {
  id: string;
  /** sha256 of frozen source material; must never change after apply. */
  checksum: string;
  kind: "baseline" | "typescript";
  /** Canonical SQL for fresh installs (baseline only). */
  sql?: string;
  /** TypeScript apply step (data migrations). */
  apply?: (db: MigrationDb) => Promise<void>;
};

function loadCanonicalSchemaSql(): string {
  // npm scripts and vitest run with cwd = repo root.
  const path = join(process.cwd(), "drizzle", "0001_canonical_schema.sql");
  return readFileSync(path, "utf8");
}

/**
 * Frozen checksum material for the TypeScript data backfill migration.
 * Editing this string after production apply will fail checksum verification.
 * Behavior changes must ship as a new migration id.
 */
export const DATA_BACKFILL_CHECKSUM_MATERIAL = [
  "0002_data_backfill",
  "backfillPublicCodes: assign public_code + legacy_slug where public_code IS NULL",
  "ensureLegalDocumentsSeeded: insert terms/privacy v1+v2 on empty; add v2 when only pre-reporting v1",
].join("\n");

function buildRegistry(): RegisteredMigration[] {
  const canonicalSql = loadCanonicalSchemaSql();
  return [
    {
      id: "0001_baseline",
      kind: "baseline",
      checksum: checksumOf(canonicalSql),
      sql: canonicalSql,
    },
    {
      id: "0002_data_backfill",
      kind: "typescript",
      checksum: checksumOf(DATA_BACKFILL_CHECKSUM_MATERIAL),
      apply: async (db) => {
        await backfillPublicCodes(db);
        await ensureLegalDocumentsSeeded(db);
      },
    },
  ];
}

let cached: RegisteredMigration[] | undefined;

export function getMigrations(): RegisteredMigration[] {
  if (!cached) cached = buildRegistry();
  return cached;
}

export function requiredMigrationSequence(): Array<{
  id: string;
  checksum: string;
}> {
  return getMigrations().map((m) => ({ id: m.id, checksum: m.checksum }));
}

/** Test helper: clear cached registry after mocking filesystem. */
export function resetMigrationRegistryCacheForTests(): void {
  cached = undefined;
}
