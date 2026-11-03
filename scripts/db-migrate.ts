import { loadNextEnvFiles } from "../lib/db/load-next-env";
import { runMigrations } from "../lib/db/migrate";

async function main(): Promise<void> {
  loadNextEnvFiles();

  const result = await runMigrations(process.env);
  const parts = [
    result.applied.length
      ? `applied: ${result.applied.join(", ")}`
      : "applied: (none)",
    result.alreadyApplied.length
      ? `already applied: ${result.alreadyApplied.join(", ")}`
      : null,
    result.adoptedBaseline ? "baseline: adopted existing schema" : null,
  ].filter(Boolean);
  console.log(`db:migrate ok (${parts.join("; ")})`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
