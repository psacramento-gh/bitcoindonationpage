import { eq, isNull } from "drizzle-orm";
import { generatePublicCode } from "@/lib/slugs";
import { pages } from "@/lib/db/schema";

type BackfillDb = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select: (...args: any[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  update: (...args: any[]) => any;
};

/**
 * Assign publicCode (and legacySlug = slug) to pages created before public URLs.
 * Idempotent: only touches rows where public_code IS NULL.
 */
export async function backfillPublicCodes(db: BackfillDb): Promise<void> {
  const missing: Array<{ id: string; slug: string; legacySlug: string | null }> =
    await db.select().from(pages).where(isNull(pages.publicCode));

  for (const row of missing) {
    let assigned = false;
    for (let attempt = 0; attempt < 8 && !assigned; attempt += 1) {
      const publicCode = generatePublicCode();
      try {
        await db
          .update(pages)
          .set({
            publicCode,
            legacySlug: row.legacySlug ?? row.slug,
          })
          .where(eq(pages.id, row.id));
        assigned = true;
      } catch (error) {
        if (!isUniqueViolation(error) || attempt === 7) throw error;
      }
    }
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String(error.code) : "";
  const message = "message" in error ? String(error.message) : "";
  return (
    code === "23505" ||
    message.toLowerCase().includes("unique") ||
    message.toLowerCase().includes("duplicate")
  );
}
