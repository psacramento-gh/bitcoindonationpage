import { and, eq, lt } from "drizzle-orm";
import { RATE_LIMITS } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";

export class RateLimitError extends Error {
  constructor() {
    super("Too many requests. Please wait and try again.");
    this.name = "RateLimitError";
  }
}

export async function enforceRateLimit(
  bucket: keyof typeof RATE_LIMITS,
  key: string
): Promise<void> {
  const { max, windowSeconds } = RATE_LIMITS[bucket];
  const limit = max();
  const windowMs = windowSeconds() * 1000;
  const db = await getDb();
  const id = `${bucket}:${key}`;
  const now = new Date();
  const existing = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, id))
    .limit(1);
  const row = existing[0];
  if (!row || now.getTime() - row.windowStart.getTime() >= windowMs) {
    await db
      .insert(rateLimits)
      .values({ key: id, windowStart: now, count: 1 })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { windowStart: now, count: 1 },
      });
    return;
  }
  if (row.count >= limit) {
    throw new RateLimitError();
  }
  await db
    .update(rateLimits)
    .set({ count: row.count + 1 })
    .where(and(eq(rateLimits.key, id), lt(rateLimits.count, limit)));
}

export async function pruneRateLimits(): Promise<void> {
  const db = await getDb();
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
}
