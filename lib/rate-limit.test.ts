import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { afterEach, describe, expect, it } from "vitest";
import { RATE_LIMITS } from "@/lib/constants";
import { schema, rateLimits } from "@/lib/db/schema";
import { requestIp } from "@/lib/http";
import { UNTRUSTED_RATE_LIMIT_SUBJECT } from "@/lib/ip-address";
import {
  RateLimitError,
  rateLimitStorageKey,
  reserveRateLimit,
} from "@/lib/rate-limit";

const RATE_LIMIT_SQL = `
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count integer NOT NULL
);
`;

const START = new Date("2026-01-01T00:00:00.000Z");
const WINDOW_MS = 60_000;
const LIMIT = 10;
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

type RateDb = Parameters<typeof reserveRateLimit>[0];

type Handle = {
  db: RateDb;
  close: () => Promise<void>;
};

let postgresState: "unknown" | "ready" | "missing" = "unknown";

async function openPostgresIfAvailable(): Promise<Handle | null> {
  if (postgresState === "unknown") {
    postgresState = (await ensurePostgresDatabase(POSTGRES_URL)) ? "ready" : "missing";
    if (postgresState === "missing") {
      console.warn(
        `Skipping PostgreSQL rate-limit tests; could not connect to ${postgresTarget(POSTGRES_URL)}`
      );
    }
  }
  if (postgresState !== "ready") return null;
  return openPostgres();
}

async function openPglite(): Promise<Handle> {
  const client = new PGlite();
  await client.exec(RATE_LIMIT_SQL);
  return {
    db: drizzlePglite(client, { schema }) as unknown as RateDb,
    close: async () => {
      await client.close();
    },
  };
}

const DEFAULT_RATE_LIMIT_POSTGRES_URL =
  "postgres://bdp:bdp@127.0.0.1:5432/bdp_rate_limit_pg";
const DEFAULT_MIGRATE_POSTGRES_URL =
  "postgres://bdp:bdp@127.0.0.1:5432/bdp_migrate_pg";

function samePostgresDatabase(left: string, right: string): boolean {
  const a = new URL(left);
  const b = new URL(right);
  const port = (url: URL) => url.port || "5432";
  return a.hostname === b.hostname && port(a) === port(b) && a.pathname === b.pathname;
}

// Migration tests drop the public schema. Keep this suite on its own database
// even when MIGRATE_POSTGRES_URL points the migration suite at a local server.
function rateLimitPostgresUrl(): string {
  const url = process.env.RATE_LIMIT_POSTGRES_URL?.trim() || DEFAULT_RATE_LIMIT_POSTGRES_URL;
  const migrateUrl = process.env.MIGRATE_POSTGRES_URL?.trim() || DEFAULT_MIGRATE_POSTGRES_URL;
  if (samePostgresDatabase(url, migrateUrl)) {
    throw new Error(
      "RATE_LIMIT_POSTGRES_URL must name a different database from the PostgreSQL migration tests."
    );
  }
  return url;
}

const POSTGRES_URL = rateLimitPostgresUrl();

function postgresTarget(url: string): string {
  const parsed = new URL(url);
  return `${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}${parsed.pathname}`;
}

async function postgresAvailable(url: string): Promise<boolean> {
  const parsed = new URL(url);
  if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
    throw new Error(
      `Refusing rate-limit test against non-local database ${postgresTarget(url)}.`
    );
  }
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 3 });
  try {
    await sql`SELECT 1`;
    return true;
  } catch {
    return false;
  } finally {
    await sql.end({ timeout: 5 }).catch(() => undefined);
  }
}

async function ensurePostgresDatabase(url: string): Promise<boolean> {
  if (await postgresAvailable(url)) return true;
  const parsed = new URL(url);
  const database = parsed.pathname.replace(/^\//u, "");
  if (!/^[a-z0-9_]+$/u.test(database)) {
    throw new Error("Refusing to create a rate-limit test database with an unexpected name.");
  }
  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = postgres(adminUrl.toString(), {
    max: 1,
    prepare: false,
    connect_timeout: 3,
  });
  try {
    await admin.unsafe(`CREATE DATABASE ${database}`);
  } catch {
    // The database may already exist, or PostgreSQL may be absent.
  } finally {
    await admin.end({ timeout: 5 }).catch(() => undefined);
  }
  return postgresAvailable(url);
}

async function openPostgres(): Promise<Handle> {
  const client = postgres(POSTGRES_URL, {
    max: 8,
    prepare: false,
    onnotice: () => undefined,
  });
  await client.unsafe("DROP TABLE IF EXISTS rate_limits");
  await client.unsafe(RATE_LIMIT_SQL);
  return {
    db: drizzlePg(client, { schema }) as unknown as RateDb,
    close: async () => {
      await client.end({ timeout: 5 });
    },
  };
}

async function outcomes(
  db: RateDb,
  count: number,
  options: { limit?: number; now?: Date; subject?: string; bucket?: string } = {}
): Promise<boolean[]> {
  const limit = options.limit ?? LIMIT;
  const now = options.now ?? START;
  const subject = options.subject ?? "203.0.113.9";
  const bucket = options.bucket ?? "admin";
  return Promise.all(
    Array.from({ length: count }, async () => {
      try {
        await reserveRateLimit(db, bucket, subject, {
          limit,
          windowMs: WINDOW_MS,
          now,
        });
        return true;
      } catch (error) {
        if (error instanceof RateLimitError) return false;
        throw error;
      }
    })
  );
}

function accepted(results: boolean[]): number {
  return results.filter(Boolean).length;
}

function registerRateLimitCases(
  label: string,
  open: () => Promise<Handle | null>
): void {
  describe(label, () => {
    it("allows requests only up to the configured limit", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        const first = await outcomes(handle.db, LIMIT);
        expect(accepted(first)).toBe(LIMIT);
        const extra = await outcomes(handle.db, 1);
        expect(accepted(extra)).toBe(0);
        const rows = await handle.db.select().from(rateLimits);
        expect(rows).toHaveLength(1);
        expect(rows[0]?.count).toBe(LIMIT + 1);
      } finally {
        await handle.close();
      }
    });

    it("accepts only the limit when many requests arrive together on an empty window", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        const results = await outcomes(handle.db, LIMIT + 15);
        expect(accepted(results)).toBe(LIMIT);
      } finally {
        await handle.close();
      }
    });

    it("accepts only one more request when simultaneous calls meet a full window", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        const filled = await outcomes(handle.db, LIMIT - 1);
        expect(accepted(filled)).toBe(LIMIT - 1);
        const boundary = await outcomes(handle.db, 8);
        expect(accepted(boundary)).toBe(1);
        const rows = await handle.db.select().from(rateLimits);
        expect(rows[0]?.count).toBe(LIMIT + 1);
      } finally {
        await handle.close();
      }
    });

    it("resets an expired window and then enforces the new window", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        expect(accepted(await outcomes(handle.db, LIMIT))).toBe(LIMIT);
        const stillOpen = new Date(START.getTime() + WINDOW_MS - 1);
        expect(accepted(await outcomes(handle.db, 1, { now: stillOpen }))).toBe(0);

        const expired = new Date(START.getTime() + WINDOW_MS);
        expect(accepted(await outcomes(handle.db, 1, { now: expired }))).toBe(1);
        expect(accepted(await outcomes(handle.db, LIMIT, { now: expired }))).toBe(LIMIT - 1);
        expect(accepted(await outcomes(handle.db, 1, { now: expired }))).toBe(0);
      } finally {
        await handle.close();
      }
    });

    it("caps a burst that arrives as a window expires", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        expect(accepted(await outcomes(handle.db, LIMIT))).toBe(LIMIT);
        const expired = new Date(START.getTime() + WINDOW_MS);
        const burst = await outcomes(handle.db, LIMIT + 12, { now: expired });
        expect(accepted(burst)).toBe(LIMIT);
      } finally {
        await handle.close();
      }
    });

    it("stores a hash of the subject and keeps buckets separate", async (ctx) => {
      const previous = process.env.RATE_LIMIT_HASH_KEY;
      process.env.RATE_LIMIT_HASH_KEY = "rate-limit-test-key";
      const handle = await open();
      if (!handle) {
        if (previous === undefined) delete process.env.RATE_LIMIT_HASH_KEY;
        else process.env.RATE_LIMIT_HASH_KEY = previous;
        ctx.skip();
        return;
      }
      try {
        const subject = "203.0.113.44";
        await reserveRateLimit(handle.db, "admin", subject, {
          limit: LIMIT,
          windowMs: WINDOW_MS,
          now: START,
        });
        await reserveRateLimit(handle.db, "create", subject, {
          limit: LIMIT,
          windowMs: WINDOW_MS,
          now: START,
        });
        const rows = await handle.db.select().from(rateLimits);
        expect(rows).toHaveLength(2);
        const keys = rows.map((row) => row.key).sort();
        expect(keys).toEqual(
          ["admin", "create"]
            .map((bucket) => rateLimitStorageKey(bucket, subject))
            .sort()
        );
        for (const key of keys) {
          expect(key).toMatch(/^[0-9a-f]{64}$/u);
          expect(key).not.toContain(subject);
          expect(key).not.toContain("admin");
        }
      } finally {
        if (previous === undefined) delete process.env.RATE_LIMIT_HASH_KEY;
        else process.env.RATE_LIMIT_HASH_KEY = previous;
        await handle.close();
      }
    });

    it("shares one bucket for untrusted forwarding headers", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        const env = {};
        const first = requestIp(
          new Headers({ "x-forwarded-for": "198.51.100.10" }),
          env
        );
        const second = requestIp(
          new Headers({ "x-forwarded-for": "203.0.113.10", "x-real-ip": "8.8.8.8" }),
          env
        );
        expect(first).toBe(UNTRUSTED_RATE_LIMIT_SUBJECT);
        expect(second).toBe(first);
        expect(accepted(await outcomes(handle.db, 1, { limit: 1, subject: first }))).toBe(1);
        expect(
          accepted(await outcomes(handle.db, 1, { limit: 1, subject: second }))
        ).toBe(0);
      } finally {
        await handle.close();
      }
    });

    it("shares one bucket for equivalent IPv6 platform addresses", async (ctx) => {
      const handle = await open();
      if (!handle) {
        ctx.skip();
        return;
      }
      try {
        const env = { VERCEL: "1" };
        const compressed = requestIp(
          new Headers({ "x-vercel-forwarded-for": "2001:db8:9:8::1" }),
          env
        );
        const expanded = requestIp(
          new Headers({
            "x-forwarded-for": "1.2.3.4",
            "x-vercel-forwarded-for": "2001:0db8:0009:0008:ffff:ffff:ffff:ffff",
          }),
          env
        );
        expect(compressed).toBe("2001:db8:9:8::/64");
        expect(expanded).toBe(compressed);
        expect(
          accepted(await outcomes(handle.db, 1, { limit: 1, subject: compressed }))
        ).toBe(1);
        expect(
          accepted(await outcomes(handle.db, 1, { limit: 1, subject: expanded }))
        ).toBe(0);
      } finally {
        await handle.close();
      }
    });
  });
}

registerRateLimitCases("PGlite rate limits", openPglite);
registerRateLimitCases("PostgreSQL rate limits", openPostgresIfAvailable);

describe("rate-limit configuration", () => {
  const previousMax = process.env.RATE_LIMIT_ADMIN_MAX;
  const previousWindow = process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS;

  afterEach(() => {
    if (previousMax === undefined) delete process.env.RATE_LIMIT_ADMIN_MAX;
    else process.env.RATE_LIMIT_ADMIN_MAX = previousMax;
    if (previousWindow === undefined) delete process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS;
    else process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS = previousWindow;
  });

  it("keeps the production administrator default at 10 attempts per 15 minutes", () => {
    delete process.env.RATE_LIMIT_ADMIN_MAX;
    delete process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS;
    expect(RATE_LIMITS.admin.max()).toBe(10);
    expect(RATE_LIMITS.admin.windowSeconds()).toBe(900);
  });

  it("applies an environment override only while that variable is set", () => {
    process.env.RATE_LIMIT_ADMIN_MAX = "4";
    process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS = "60";
    expect(RATE_LIMITS.admin.max()).toBe(4);
    expect(RATE_LIMITS.admin.windowSeconds()).toBe(60);
    delete process.env.RATE_LIMIT_ADMIN_MAX;
    delete process.env.RATE_LIMIT_ADMIN_WINDOW_SECONDS;
    expect(RATE_LIMITS.admin.max()).toBe(10);
    expect(RATE_LIMITS.admin.windowSeconds()).toBe(900);
  });

  it("does not raise the built-in limit for preview", () => {
    const source = readFileSync(path.join(repoRoot, "lib/constants.ts"), "utf8");
    expect(source).not.toMatch(/VERCEL_ENV/);
  });
});

describe("rate-limited routes", () => {
  it("sends every limited route through enforceRateLimit and the request headers", () => {
    const apiRoot = path.join(repoRoot, "app/api");
    const found: string[] = [];
    const walk = (directory: string) => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
          continue;
        }
        if (!entry.name.endsWith(".ts") || entry.name.endsWith(".test.ts")) continue;
        const source = readFileSync(fullPath, "utf8");
        if (!source.includes("enforceRateLimit(")) continue;
        const relative = path.relative(apiRoot, fullPath).split(path.sep).join("/");
        found.push(relative);
        const calls = source.match(/enforceRateLimit\(/g) ?? [];
        const safe =
          source.match(/enforceRateLimit\(\s*"[a-z0-9]+",\s*request\.headers\s*\)/g) ?? [];
        expect(safe).toHaveLength(calls.length);
        expect(source).not.toMatch(/x-forwarded-for|x-real-ip|x-vercel-forwarded-for/i);
      }
    };
    walk(apiRoot);
    expect(found.sort()).toEqual([
      "admin/login/route.ts",
      "bip353/resolve/route.ts",
      "manage/confirm-payment-details/route.ts",
      "manage/link-verifications/check/route.ts",
      "manage/link-verifications/prepare/route.ts",
      "manage/link-verifications/route.ts",
      "manage/route.ts",
      "pages/route.ts",
      "paynym/resolve/route.ts",
      "reports/route.ts",
      "visit/route.ts",
    ]);
  });
});
