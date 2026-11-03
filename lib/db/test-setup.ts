import { resetDbCacheForTests } from "@/lib/db";
import { runMigrations } from "@/lib/db/migrate";

/**
 * Prepare a test database (PGlite or Postgres) by running explicit migrations.
 * Kept separate from the production `getDb` module so migrate/seed code stays
 * out of the runtime client path.
 */
export async function prepareTestDatabase(
  env: NodeJS.ProcessEnv = process.env
): Promise<void> {
  resetDbCacheForTests();
  await runMigrations(env);
  resetDbCacheForTests();
}
