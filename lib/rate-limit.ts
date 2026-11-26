import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
import { lt, sql } from "drizzle-orm";
import { RATE_LIMITS } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";
import { requestIp } from "@/lib/http";

export class RateLimitError extends Error {
  constructor() {
    super("Too many requests. Please wait and try again.");
    this.name = "RateLimitError";
  }
}

type AppDatabase = Awaited<ReturnType<typeof getDb>>;

export type RateLimitReservation = {
  limit: number;
  windowMs: number;
  now?: Date;
};

let warnedMissingHashKey = false;

/**
 * One statement reserves a slot. The request is allowed only when the
 * returned count is still within the limit. Concurrent calls lock the row,
 * so two requests cannot both keep an increment that the other also wrote.
 * An expired window resets inside that same statement.
 *
 * The stored key is a hash of the bucket and subject. Set
 * `RATE_LIMIT_HASH_KEY` so the hash is keyed. The address itself is not stored.
 */
export async function reserveRateLimit(
  db: AppDatabase,
  bucket: string,
  subject: string,
  options: RateLimitReservation
): Promise<void> {
  const { limit, windowMs } = options;
  if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(windowMs) || windowMs < 1) {
    throw new RateLimitError();
  }

  const now = options.now ?? new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  const cap = limit + 1;
  const key = rateLimitStorageKey(bucket, subject);
  // ISO strings keep postgres.js from receiving a Date inside a SQL fragment.
  const nowIso = now.toISOString();
  const cutoffIso = cutoff.toISOString();

  const updated = await db
    .insert(rateLimits)
    .values({ key, windowStart: now, count: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`CASE WHEN ${rateLimits.windowStart} <= ${cutoffIso}::timestamptz THEN 1 ELSE LEAST(${rateLimits.count} + 1, ${cap}) END`,
        windowStart: sql`CASE WHEN ${rateLimits.windowStart} <= ${cutoffIso}::timestamptz THEN ${nowIso}::timestamptz ELSE ${rateLimits.windowStart} END`,
      },
    })
    .returning({ count: rateLimits.count });

  const count = Number(updated[0]?.count);
  if (!Number.isInteger(count) || count > limit) {
    throw new RateLimitError();
  }
}

export async function enforceRateLimit(
  bucket: keyof typeof RATE_LIMITS,
  headerList: Headers
): Promise<void> {
  const { max, windowSeconds } = RATE_LIMITS[bucket];
  const db = await getDb();
  await reserveRateLimit(db, bucket, requestIp(headerList), {
    limit: max(),
    windowMs: windowSeconds() * 1000,
  });
}

export function rateLimitStorageKey(bucket: string, subject: string): string {
  const material = utf8ToBytes(`rate-limit:v1:${bucket}:${subject}`);
  const secret = process.env.RATE_LIMIT_HASH_KEY?.trim();
  if (!secret && process.env.VERCEL_ENV === "production" && !warnedMissingHashKey) {
    warnedMissingHashKey = true;
    console.warn(
      "RATE_LIMIT_HASH_KEY is unset in production. Rate-limit identifiers are hashed without a key, so an IPv4 address could be recovered by trying every address. Set RATE_LIMIT_HASH_KEY to a random secret of at least 128 bits."
    );
  }
  if (secret) return bytesToHex(hmac(sha256, utf8ToBytes(secret), material));
  return bytesToHex(sha256(material));
}

export async function pruneRateLimits(): Promise<void> {
  const db = await getDb();
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
}
