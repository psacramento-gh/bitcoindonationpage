import { databaseIdentityFromUrl } from "@/lib/db/connection-url";

export type PreviewIsolationEnv = Partial<
  Pick<NodeJS.ProcessEnv, "VERCEL_ENV" | "PRODUCTION_DATABASE_IDENTITY">
> &
  Record<string, string | undefined>;

export function isPreviewEnvironment(
  env: PreviewIsolationEnv = process.env
): boolean {
  return env.VERCEL_ENV === "preview";
}

/**
 * When running in a Vercel Preview deployment, refuse any connection whose
 * host/database identity matches PRODUCTION_DATABASE_IDENTITY.
 *
 * PRODUCTION_DATABASE_IDENTITY must be set in Preview (host[:port]/dbname,
 * no credentials) so the check can run without production secrets.
 */
export function assertPreviewNotProductionDatabase(
  connectionUrl: string,
  env: PreviewIsolationEnv = process.env
): void {
  if (!isPreviewEnvironment(env)) return;

  const productionIdentity = env.PRODUCTION_DATABASE_IDENTITY?.trim();
  if (!productionIdentity) {
    throw new Error(
      "Preview deployments require PRODUCTION_DATABASE_IDENTITY (host[:port]/dbname of production). " +
        "Set it in the Vercel Preview environment so preview cannot target production by mistake."
    );
  }

  const target = databaseIdentityFromUrl(connectionUrl);
  const expected = productionIdentity.toLowerCase();
  if (target === expected) {
    throw new Error(
      "Preview refused: database URL matches PRODUCTION_DATABASE_IDENTITY. " +
        "Preview must use an isolated Neon branch/database, not production."
    );
  }
}
