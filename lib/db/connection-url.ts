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
  const port = parsed.port;
  const database = decodeURIComponent(
    parsed.pathname.replace(/^\//, "") || ""
  ).toLowerCase();
  if (!host || !database) {
    throw new Error(
      "Database URL must include a host and database name for identity checks."
    );
  }
  return normalizeDatabaseIdentity(`${host}${port ? `:${port}` : ""}/${database}`);
}

/**
 * Strip Neon pooled-hostname marker so direct and pooler endpoints compare equal.
 * Example: ep-x-pooler.us-east-1.aws.neon.tech → ep-x.us-east-1.aws.neon.tech
 */
export function stripNeonPoolerHostname(hostname: string): string {
  return hostname.toLowerCase().replace(/-pooler\./g, ".");
}

/**
 * Canonical database identity: host[/dbname] with Neon pooler suffix removed
 * and default Postgres port 5432 omitted.
 *
 * Accepts either `host[:port]/database` or a full postgres URL.
 */
export function normalizeDatabaseIdentity(identityOrUrl: string): string {
  const raw = identityOrUrl.trim();
  if (!raw) {
    throw new Error("Database identity must not be empty.");
  }

  if (/^[a-z]+:\/\//i.test(raw)) {
    // Full URL path — recurse through URL parser (avoids double-normalizing).
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      throw new Error(
        "Invalid database URL. Expected a postgres:// or postgresql:// connection string."
      );
    }
    const host = stripNeonPoolerHostname(parsed.hostname || "");
    const port = parsed.port;
    const database = decodeURIComponent(
      parsed.pathname.replace(/^\//, "") || ""
    ).toLowerCase();
    if (!host || !database) {
      throw new Error(
        "Database URL must include a host and database name for identity checks."
      );
    }
    const portPart = port && port !== "5432" ? `:${port}` : "";
    return `${host}${portPart}/${database}`;
  }

  const slash = raw.lastIndexOf("/");
  if (slash <= 0 || slash === raw.length - 1) {
    throw new Error(
      "Database identity must look like host[:port]/database (no credentials)."
    );
  }
  const hostPort = raw.slice(0, slash).toLowerCase();
  const database = decodeURIComponent(raw.slice(slash + 1)).toLowerCase();
  if (!database) {
    throw new Error("Database identity must include a database name.");
  }

  let host = hostPort;
  let port = "";
  const colon = hostPort.lastIndexOf(":");
  if (colon > 0 && /^\d+$/.test(hostPort.slice(colon + 1))) {
    host = hostPort.slice(0, colon);
    port = hostPort.slice(colon + 1);
  }
  host = stripNeonPoolerHostname(host);
  if (!host) {
    throw new Error("Database identity must include a host.");
  }
  const portPart = port && port !== "5432" ? `:${port}` : "";
  return `${host}${portPart}/${database}`;
}

export function databaseIdentitiesMatch(a: string, b: string): boolean {
  return normalizeDatabaseIdentity(a) === normalizeDatabaseIdentity(b);
}

export function shouldUseSsl(url: string): boolean {
  if (url.includes("localhost") || url.includes("127.0.0.1")) return false;
  return true;
}
