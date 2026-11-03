import { loadEnvConfig } from "@next/env";
import { resolve } from "node:path";

/**
 * Load Next.js env files (`.env`, `.env.local`, mode-specific) into `process.env`.
 * Existing process env wins (same as Next). Used by standalone scripts such as
 * `db:migrate` that do not boot the Next runtime themselves.
 */
export function loadNextEnvFiles(
  projectDir: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env,
  options?: { forceReload?: boolean }
): void {
  const isDev = env.NODE_ENV !== "production";
  loadEnvConfig(
    resolve(projectDir),
    isDev,
    undefined,
    options?.forceReload ?? false
  );
}
