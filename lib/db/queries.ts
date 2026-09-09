import { and, eq, gt, lt } from "drizzle-orm";
import { SLUG_RESERVATION_DAYS } from "@/lib/constants";
import { isReservedSlug } from "@/lib/slugs";
import {
  editKeyVerifier,
  hallmarkIdentityFromEditKey,
} from "@/lib/crypto";
import { getDb } from "@/lib/db";
import { pages, sessions, slugReservations } from "@/lib/db/schema";
import type { PageContent, PublicPage } from "@/lib/types";

function toPublicPage(row: typeof pages.$inferSelect): PublicPage {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    intro: row.intro,
    externalUrl: row.externalUrl,
    externalLinkLabel: row.externalLinkLabel,
    lightningAddress: row.lightningAddress,
    bolt12Offer: row.bolt12Offer,
    silentPaymentAddress: row.silentPaymentAddress,
    bip47PaymentCode: row.bip47PaymentCode,
    hallmarkIdentity: row.hallmarkIdentity,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class SlugTakenError extends Error {
  constructor() {
    super("That URL is already in use. Choose a different slug.");
    this.name = "SlugTakenError";
  }
}

export async function isSlugAvailable(
  slug: string,
  exceptPageId?: string
): Promise<boolean> {
  if (isReservedSlug(slug)) {
    if (!exceptPageId) return false;
    const db = await getDb();
    const existing = await db
      .select({ id: pages.id })
      .from(pages)
      .where(eq(pages.slug, slug))
      .limit(1);
    return existing[0]?.id === exceptPageId;
  }
  const db = await getDb();
  const now = new Date();
  const existing = await db
    .select({ id: pages.id })
    .from(pages)
    .where(eq(pages.slug, slug))
    .limit(1);
  if (existing[0] && existing[0].id !== exceptPageId) return false;
  const reserved = await db
    .select()
    .from(slugReservations)
    .where(
      and(eq(slugReservations.slug, slug), gt(slugReservations.reservedUntil, now))
    )
    .limit(1);
  if (reserved[0] && reserved[0].pageId !== exceptPageId) return false;
  return true;
}

export async function createPage(input: {
  content: PageContent;
  editKey: string;
}): Promise<PublicPage> {
  const db = await getDb();
  if (!(await isSlugAvailable(input.content.slug))) {
    throw new SlugTakenError();
  }
  const now = new Date();
  const row = {
    id: crypto.randomUUID(),
    slug: input.content.slug,
    title: input.content.title,
    intro: input.content.intro,
    externalUrl: input.content.externalUrl,
    externalLinkLabel: input.content.externalLinkLabel,
    lightningAddress: input.content.lightningAddress,
    bolt12Offer: input.content.bolt12Offer,
    silentPaymentAddress: input.content.silentPaymentAddress,
    bip47PaymentCode: input.content.bip47PaymentCode,
    editKeyVerifier: editKeyVerifier(input.editKey),
    hallmarkIdentity: hallmarkIdentityFromEditKey(input.editKey),
    createdAt: now,
    updatedAt: now,
  };
  try {
    await db.insert(pages).values(row);
  } catch (error) {
    if (isUniqueViolation(error)) throw new SlugTakenError();
    throw error;
  }
  return toPublicPage(row);
}

export async function getPageBySlug(slug: string): Promise<PublicPage | null> {
  const db = await getDb();
  const rows = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
  return rows[0] ? toPublicPage(rows[0]) : null;
}

export async function getPageByVerifier(
  verifier: string
): Promise<PublicPage | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(pages)
    .where(eq(pages.editKeyVerifier, verifier))
    .limit(1);
  return rows[0] ? toPublicPage(rows[0]) : null;
}

export async function getPageById(id: string): Promise<PublicPage | null> {
  const db = await getDb();
  const rows = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
  return rows[0] ? toPublicPage(rows[0]) : null;
}

export async function updatePage(
  pageId: string,
  content: PageContent
): Promise<PublicPage> {
  const db = await getDb();
  const current = await getPageById(pageId);
  if (!current) {
    const error = new Error("Page not found.");
    error.name = "NotFoundError";
    throw error;
  }
  if (content.slug !== current.slug) {
    if (!(await isSlugAvailable(content.slug, pageId))) {
      throw new SlugTakenError();
    }
  }
  const now = new Date();
  await db
    .update(pages)
    .set({
      slug: content.slug,
      title: content.title,
      intro: content.intro,
      externalUrl: content.externalUrl,
      externalLinkLabel: content.externalLinkLabel,
      lightningAddress: content.lightningAddress,
      bolt12Offer: content.bolt12Offer,
      silentPaymentAddress: content.silentPaymentAddress,
      bip47PaymentCode: content.bip47PaymentCode,
      updatedAt: now,
    })
    .where(eq(pages.id, pageId));
  if (content.slug !== current.slug) {
    const reservedUntil = new Date(
      now.getTime() + SLUG_RESERVATION_DAYS * 24 * 60 * 60 * 1000
    );
    await db
      .insert(slugReservations)
      .values({
        slug: current.slug,
        pageId,
        reservedUntil,
      })
      .onConflictDoUpdate({
        target: slugReservations.slug,
        set: { pageId, reservedUntil },
      });
  }
  const updated = await getPageById(pageId);
  if (!updated) throw new Error("Page not found.");
  return updated;
}

export async function deletePage(pageId: string): Promise<void> {
  const db = await getDb();
  await db.delete(sessions).where(eq(sessions.pageId, pageId));
  await db.delete(slugReservations).where(eq(slugReservations.pageId, pageId));
  await db.delete(pages).where(eq(pages.id, pageId));
}

export async function createSessionRecord(input: {
  pageId: string;
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  const db = await getDb();
  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    pageId: input.pageId,
    sessionTokenHash: input.tokenHash,
    createdAt: new Date(),
    expiresAt: input.expiresAt,
  });
}

export async function getSessionByHash(tokenHash: string) {
  const db = await getDb();
  const now = new Date();
  const rows = await db
    .select()
    .from(sessions)
    .where(
      and(eq(sessions.sessionTokenHash, tokenHash), gt(sessions.expiresAt, now))
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function deleteSessionByHash(tokenHash: string): Promise<void> {
  const db = await getDb();
  await db.delete(sessions).where(eq(sessions.sessionTokenHash, tokenHash));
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

export async function expireOldReservations(): Promise<void> {
  const db = await getDb();
  const now = new Date();
  await db.delete(slugReservations).where(lt(slugReservations.reservedUntil, now));
}
