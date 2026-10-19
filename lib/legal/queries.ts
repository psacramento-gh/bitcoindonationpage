import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { legalDocuments } from "@/lib/db/schema";
import type { LegalDocument, LegalDocumentKind } from "@/lib/legal/types";
import { isLegalDocumentKind } from "@/lib/legal/types";

function toLegalDocument(row: typeof legalDocuments.$inferSelect): LegalDocument {
  if (!isLegalDocumentKind(row.kind)) {
    throw new Error(`Unknown legal document kind: ${row.kind}`);
  }
  return {
    id: row.id,
    kind: row.kind,
    version: row.version,
    bodyMarkdown: row.bodyMarkdown,
    publishedAt: row.publishedAt,
  };
}

function nextVersion(current: string | null): string {
  if (!current) return "1";
  const parsed = Number.parseInt(current, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    throw new Error(`Invalid legal document version: ${current}`);
  }
  return String(parsed + 1);
}

export async function listLegalDocuments(
  kind: LegalDocumentKind
): Promise<LegalDocument[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.kind, kind))
    .orderBy(desc(sql`(${legalDocuments.version})::int`));
  return rows.map(toLegalDocument);
}

export async function getLegalDocument(
  kind: LegalDocumentKind,
  version: string
): Promise<LegalDocument | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(legalDocuments)
    .where(and(eq(legalDocuments.kind, kind), eq(legalDocuments.version, version)))
    .limit(1);
  return rows[0] ? toLegalDocument(rows[0]) : null;
}

export async function getCurrentLegalDocument(
  kind: LegalDocumentKind
): Promise<LegalDocument | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.kind, kind))
    .orderBy(desc(sql`(${legalDocuments.version})::int`))
    .limit(1);
  return rows[0] ? toLegalDocument(rows[0]) : null;
}

export async function getCurrentLegalVersions(): Promise<{
  termsVersion: string;
  privacyVersion: string;
}> {
  const [terms, privacy] = await Promise.all([
    getCurrentLegalDocument("terms"),
    getCurrentLegalDocument("privacy"),
  ]);
  if (!terms || !privacy) {
    throw new Error("Legal documents are not seeded.");
  }
  return {
    termsVersion: terms.version,
    privacyVersion: privacy.version,
  };
}

export async function publishLegalDocument(
  kind: LegalDocumentKind,
  bodyMarkdown: string
): Promise<LegalDocument> {
  const trimmed = bodyMarkdown.trim();
  if (!trimmed) {
    const error = new Error("Document body is required.");
    error.name = "ValidationError";
    throw error;
  }

  const db = await getDb();
  const current = await getCurrentLegalDocument(kind);
  const version = nextVersion(current?.version ?? null);
  const now = new Date();
  const row = {
    id: crypto.randomUUID(),
    kind,
    version,
    bodyMarkdown: trimmed,
    publishedAt: now,
  };
  await db.insert(legalDocuments).values(row);
  return toLegalDocument(row);
}
