/**
 * Normalize a Postgres connection URL to host/database identity for comparison.
 * Does not include credentials.
 */
export function databaseIdentityFromUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(
      "Invalid database URL. Expected a postgres:// or postgresql:// connection string."
    );
  }
  const protocol = parsed.protocol.replace(/:$/, "").toLowerCase();
  if (protocol !== "postgres" && protocol !== "postgresql") {
    throw new Error(
      `Unsupported database URL protocol "${parsed.protocol}". Expected postgres: or postgresql:.`
    );
  }
  const host = (parsed.hostname || "").toLowerCase();
  const port = parsed.port ? `:${parsed.port}` : "";
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, "") || "").toLowerCase();
  if (!host || !database) {
    throw new Error(
      "Database URL must include a host and database name for identity checks."
    );
  }
  return `${host}${port}/${database}`;
}

export function shouldUseSsl(url: string): boolean {
  if (url.includes("localhost") || url.includes("127.0.0.1")) return false;
  return true;
}
