import { and, asc, desc, eq, gt, lt, or, sql } from "drizzle-orm";
import { SLUG_RESERVATION_DAYS } from "@/lib/constants";
import { isReservedSlug } from "@/lib/slugs";
import {
  editKeyVerifier,
  hallmarkIdentityFromEditKey,
} from "@/lib/crypto";
import { getDb } from "@/lib/db";
import {
  adminSessions,
  moderationEvents,
  pages,
  sessions,
  slugReservations,
} from "@/lib/db/schema";
import { escapeLikePattern, normalizePageStatus, PAGE_STATUS } from "@/lib/moderation";
import type {
  AdminPageDetail,
  AdminPageSummary,
  AdminStatusFilter,
  ExternalLink,
  ModerationAction,
  ModerationEvent,
  PageContent,
  PublicPage,
} from "@/lib/types";

function normalizeLinks(value: unknown): ExternalLink[] {
  if (!Array.isArray(value)) return [];
  const links: ExternalLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const label = "label" in item ? item.label : null;
    const url = "url" in item ? item.url : null;
    if (typeof label !== "string" || typeof url !== "string") continue;
    const trimmedLabel = label.trim();
    const trimmedUrl = url.trim();
    if (!trimmedLabel || !trimmedUrl) continue;
    links.push({ label: trimmedLabel, url: trimmedUrl });
  }
  return links;
}

function toPublicPage(row: typeof pages.$inferSelect): PublicPage {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    intro: row.intro,
    links: normalizeLinks(row.links),
    lightningAddress: row.lightningAddress,
    bolt12Offer: row.bolt12Offer,
    bolt12Bip353Address: row.bolt12Bip353Address,
    silentPaymentAddress: row.silentPaymentAddress,
    bip47Paynym: row.bip47Paynym,
    bip47PaymentCode: row.bip47PaymentCode,
    hallmarkIdentity: row.hallmarkIdentity,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: normalizePageStatus(row.status),
  };
}

function toAdminSummary(row: {
  id: string;
  slug: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  status: string;
}): AdminPageSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: normalizePageStatus(row.status),
  };
}

function toModerationEvent(row: typeof moderationEvents.$inferSelect): ModerationEvent {
  return {
    id: row.id,
    action: row.action === "reactivated" ? "reactivated" : "deactivated",
    reason: row.reason,
    createdAt: row.createdAt,
  };
}

function adminSearchCondition(query: string) {
  const pattern = `%${escapeLikePattern(query)}%`;
  return or(
    sql`${pages.slug} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.title} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.lightningAddress} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bolt12Offer} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bolt12Bip353Address} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.silentPaymentAddress} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bip47PaymentCode} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bip47Paynym} ILIKE ${pattern} ESCAPE '\\'`
  );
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
    links: input.content.links,
    lightningAddress: input.content.lightningAddress,
    bolt12Offer: input.content.bolt12Offer,
    bolt12Bip353Address: input.content.bolt12Bip353Address,
    silentPaymentAddress: input.content.silentPaymentAddress,
    bip47Paynym: input.content.bip47Paynym,
    bip47PaymentCode: input.content.bip47PaymentCode,
    editKeyVerifier: editKeyVerifier(input.editKey),
    hallmarkIdentity: hallmarkIdentityFromEditKey(input.editKey),
    status: PAGE_STATUS.active,
    deactivatedAt: null,
    moderationReason: null,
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
      links: content.links,
      lightningAddress: content.lightningAddress,
      bolt12Offer: content.bolt12Offer,
      bolt12Bip353Address: content.bolt12Bip353Address,
      silentPaymentAddress: content.silentPaymentAddress,
      bip47Paynym: content.bip47Paynym,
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
  await db.delete(moderationEvents).where(eq(moderationEvents.pageId, pageId));
  await db.delete(sessions).where(eq(sessions.pageId, pageId));
  await db.delete(slugReservations).where(eq(slugReservations.pageId, pageId));
  await db.delete(pages).where(eq(pages.id, pageId));
}

export async function listPagesForAdmin(input: {
  q?: string;
  status?: AdminStatusFilter;
}): Promise<AdminPageSummary[]> {
  const db = await getDb();
  const filters = [];
  if (input.status === PAGE_STATUS.active || input.status === PAGE_STATUS.deactivated) {
    filters.push(eq(pages.status, input.status));
  }
  const query = input.q?.trim();
  if (query) {
    filters.push(adminSearchCondition(query));
  }
  const rows = await db
    .select({
      id: pages.id,
      slug: pages.slug,
      title: pages.title,
      createdAt: pages.createdAt,
      updatedAt: pages.updatedAt,
      status: pages.status,
    })
    .from(pages)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(pages.createdAt));
  return rows.map(toAdminSummary);
}

export async function getAdminPage(pageId: string): Promise<AdminPageDetail | null> {
  const db = await getDb();
  const rows = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  const row = rows[0];
  if (!row) return null;
  const events = await db
    .select()
    .from(moderationEvents)
    .where(eq(moderationEvents.pageId, pageId))
    .orderBy(asc(moderationEvents.createdAt));
  return {
    ...toPublicPage(row),
    deactivatedAt: row.deactivatedAt,
    moderationReason: row.moderationReason,
    events: events.map(toModerationEvent),
  };
}

export class ModerationStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ModerationStateError";
  }
}

export async function deactivatePage(
  pageId: string,
  reason: string | null
): Promise<AdminPageDetail> {
  return applyModerationChange({
    pageId,
    expectedStatus: PAGE_STATUS.active,
    nextStatus: PAGE_STATUS.deactivated,
    action: "deactivated",
    reason,
    alreadyMessage: "This page is already deactivated.",
  });
}

export async function reactivatePage(pageId: string): Promise<AdminPageDetail> {
  return applyModerationChange({
    pageId,
    expectedStatus: PAGE_STATUS.deactivated,
    nextStatus: PAGE_STATUS.active,
    action: "reactivated",
    reason: null,
    alreadyMessage: "This page is already active.",
  });
}

async function applyModerationChange(input: {
  pageId: string;
  expectedStatus: "active" | "deactivated";
  nextStatus: "active" | "deactivated";
  action: ModerationAction;
  reason: string | null;
  alreadyMessage: string;
}): Promise<AdminPageDetail> {
  const db = await getDb();
  const now = new Date();
  const fields =
    input.nextStatus === PAGE_STATUS.deactivated
      ? {
          status: PAGE_STATUS.deactivated,
          deactivatedAt: now,
          moderationReason: input.reason,
        }
      : {
          status: PAGE_STATUS.active,
          deactivatedAt: null,
          moderationReason: null,
        };
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(pages)
      .set(fields)
      .where(and(eq(pages.id, input.pageId), eq(pages.status, input.expectedStatus)))
      .returning({ id: pages.id });
    if (updated.length === 0) {
      const existing = await tx
        .select({ id: pages.id })
        .from(pages)
        .where(eq(pages.id, input.pageId))
        .limit(1);
      if (!existing[0]) {
        const error = new Error("Page not found.");
        error.name = "NotFoundError";
        throw error;
      }
      throw new ModerationStateError(input.alreadyMessage);
    }
    await tx.insert(moderationEvents).values({
      id: crypto.randomUUID(),
      pageId: input.pageId,
      action: input.action,
      reason: input.reason,
      createdAt: now,
    });
  });
  const result = await getAdminPage(input.pageId);
  if (!result) throw new Error("Page not found.");
  return result;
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

export async function createAdminSessionRecord(input: {
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  const db = await getDb();
  await db.insert(adminSessions).values({
    id: crypto.randomUUID(),
    sessionTokenHash: input.tokenHash,
    createdAt: new Date(),
    expiresAt: input.expiresAt,
  });
}

export async function getAdminSessionByHash(tokenHash: string) {
  const db = await getDb();
  const now = new Date();
  const rows = await db
    .select()
    .from(adminSessions)
    .where(
      and(eq(adminSessions.sessionTokenHash, tokenHash), gt(adminSessions.expiresAt, now))
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function deleteAdminSessionByHash(tokenHash: string): Promise<void> {
  const db = await getDb();
  await db.delete(adminSessions).where(eq(adminSessions.sessionTokenHash, tokenHash));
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
