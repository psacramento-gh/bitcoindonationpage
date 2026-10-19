import { desc, eq, sql } from "drizzle-orm";
import { legalDocuments } from "@/lib/db/schema";
import {
  seedBodyMarkdownV1,
  seedBodyMarkdownV2,
} from "@/lib/legal/seed/bodies";
import type { LegalDocumentKind } from "@/lib/legal/types";

type SeedDb = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select: (...args: any[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  insert: (...args: any[]) => any;
};

export const REPORTING_DISCLOSURE_MARKER = "Report this page";

async function insertSeedVersion(
  db: SeedDb,
  kind: LegalDocumentKind,
  version: string,
  bodyMarkdown: string
): Promise<void> {
  await db
    .insert(legalDocuments)
    .values({
      id: crypto.randomUUID(),
      kind,
      version,
      bodyMarkdown,
      publishedAt: new Date(),
    })
    .onConflictDoNothing({
      target: [legalDocuments.kind, legalDocuments.version],
    });
}

/**
 * Ensure Terms and Privacy exist, and that deployments that still only have
 * pre-reporting v1 get an immutable v2 publish with the reporting disclosure.
 */
export async function ensureLegalDocumentsSeeded(db: SeedDb): Promise<void> {
  for (const kind of ["terms", "privacy"] as const) {
    const existing: Array<{ id: string; version: string; bodyMarkdown: string }> =
      await db
        .select({
          id: legalDocuments.id,
          version: legalDocuments.version,
          bodyMarkdown: legalDocuments.bodyMarkdown,
        })
        .from(legalDocuments)
        .where(eq(legalDocuments.kind, kind))
        .orderBy(desc(sql`(${legalDocuments.version})::int`))
        .limit(1);

    if (!existing[0]) {
      // Fresh install: keep immutable v1 history, then publish current v2.
      await insertSeedVersion(db, kind, "1", seedBodyMarkdownV1(kind));
      await insertSeedVersion(db, kind, "2", seedBodyMarkdownV2(kind));
      continue;
    }

    const current = existing[0];
    if (
      current.version === "1" &&
      !current.bodyMarkdown.includes(REPORTING_DISCLOSURE_MARKER)
    ) {
      await insertSeedVersion(db, kind, "2", seedBodyMarkdownV2(kind));
    }
  }
}
