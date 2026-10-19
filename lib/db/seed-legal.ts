import { eq } from "drizzle-orm";
import { legalDocuments } from "@/lib/db/schema";
import { seedBodyMarkdown } from "@/lib/legal/seed/bodies";

type SeedDb = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select: (...args: any[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  insert: (...args: any[]) => any;
};

/** Insert v1 seed copy when a kind has no rows yet. */
export async function ensureLegalDocumentsSeeded(db: SeedDb): Promise<void> {
  for (const kind of ["terms", "privacy"] as const) {
    const existing: Array<{ id: string }> = await db
      .select({ id: legalDocuments.id })
      .from(legalDocuments)
      .where(eq(legalDocuments.kind, kind))
      .limit(1);
    if (existing[0]) continue;
    // Race-safe: concurrent cold starts may both pass the check above.
    await db
      .insert(legalDocuments)
      .values({
        id: crypto.randomUUID(),
        kind,
        version: "1",
        bodyMarkdown: seedBodyMarkdown(kind),
        publishedAt: new Date(),
      })
      .onConflictDoNothing({
        target: [legalDocuments.kind, legalDocuments.version],
      });
  }
}
