import { requiredMigrationSequence } from "@/lib/db/migrations/registry";

export type LedgerQueryResult = {
  id: string;
  checksum: string;
};

/**
 * Verify every required migration id is present with a matching checksum.
 */
export function assertMigrationSequenceReady(
  ledger: LedgerQueryResult[]
): void {
  const byId = new Map(ledger.map((row) => [row.id, row.checksum]));
  const required = requiredMigrationSequence();
  const problems: string[] = [];

  for (const migration of required) {
    const applied = byId.get(migration.id);
    if (!applied) {
      problems.push(`missing migration ${migration.id}`);
      continue;
    }
    if (applied !== migration.checksum) {
      problems.push(
        `checksum mismatch for ${migration.id} (db=${applied}, expected=${migration.checksum})`
      );
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `Database schema is not ready: ${problems.join("; ")}. ` +
        `Run \`npm run db:migrate\` against the direct database URL before serving traffic.`
    );
  }
}
