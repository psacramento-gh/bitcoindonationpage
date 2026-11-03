const DEFAULT_POOL_MAX = 1;

/**
 * Parse DATABASE_POOL_MAX. Default is 1 (preserve current behavior until the
 * pooling follow-up measures 1 vs 3).
 */
export function parseDatabasePoolMax(
  raw: string | undefined = process.env.DATABASE_POOL_MAX
): number {
  if (raw === undefined || raw.trim() === "") return DEFAULT_POOL_MAX;
  const value = Number(raw);
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 1) {
    throw new Error(
      `DATABASE_POOL_MAX must be a positive integer (got ${JSON.stringify(raw)}).`
    );
  }
  return value;
}

export { DEFAULT_POOL_MAX };
