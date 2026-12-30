import {
  and,
  asc,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import {
  editKeyVerifier,
  hallmarkIdentityFromEditKey,
} from "@/lib/crypto";
import { getDb } from "@/lib/db";
import {
  adminSessions,
  linkVerifications,
  moderationEvents,
  pageReports,
  pages,
  sessions,
} from "@/lib/db/schema";
import { LINK_VERIFICATION_RECHECK_MS } from "@/lib/constants";
import { canonicalDomainLinkUrl } from "@/lib/link-verification/domain";
import { canonicalGithubProfileUrl } from "@/lib/link-verification/github-profile";
import { generateLinkProofToken } from "@/lib/link-verification/tokens";
import type {
  LinkVerificationManageView,
  LinkVerificationMethod,
  LinkVerificationProvider,
  LinkVerificationStatus,
  LinkVerificationView,
} from "@/lib/link-verification/types";
import { escapeLikePattern, normalizePageStatus, PAGE_STATUS } from "@/lib/moderation";
import { lifecycleDeadlinesFrom } from "@/lib/page-lifecycle";
import {
  isReportReason,
  isReportStatus,
  type ReportReason,
  type ReportStatus,
} from "@/lib/reports";
import { generatePublicCode } from "@/lib/slugs";
import { normalizeAccentColor } from "@/lib/accent-colors";
import type {
  AdminPageDetail,
  AdminPageReportSummary,
  AdminPageSummary,
  AdminReportStatusFilter,
  AdminStatusFilter,
  ExternalLink,
  ModerationAction,
  ModerationEvent,
  PageContent,
  PageReport,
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
    publicCode: row.publicCode,
    slug: row.slug,
    title: row.title,
    intro: row.intro,
    links: normalizeLinks(row.links),
    accentColor: normalizeAccentColor(row.accentColor),
    lightningAddress: row.lightningAddress,
    bolt12Offer: row.bolt12Offer,
    bolt12Bip353Address: row.bolt12Bip353Address,
    silentPaymentAddress: row.silentPaymentAddress,
    bip47Paynym: row.bip47Paynym,
    bip47PaymentCode: row.bip47PaymentCode,
    showPaymentMethodDetails: row.showPaymentMethodDetails !== false,
    hallmarkIdentity: row.hallmarkIdentity,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: normalizePageStatus(row.status),
    paymentDetailsConfirmedAt: row.paymentDetailsConfirmedAt ?? null,
    confirmationDueAt: row.confirmationDueAt ?? null,
    deleteAfterAt: row.deleteAfterAt ?? null,
    termsAcceptedAt: row.termsAcceptedAt ?? null,
    termsVersion: row.termsVersion ?? null,
    privacyVersion: row.privacyVersion ?? null,
  };
}

function toAdminSummary(row: {
  id: string;
  publicCode: string;
  slug: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  status: string;
  paymentDetailsConfirmedAt: Date | null;
  confirmationDueAt: Date | null;
  deleteAfterAt: Date | null;
  openReportCount?: number;
}): AdminPageSummary {
  return {
    id: row.id,
    publicCode: row.publicCode,
    slug: row.slug,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: normalizePageStatus(row.status),
    paymentDetailsConfirmedAt: row.paymentDetailsConfirmedAt ?? null,
    confirmationDueAt: row.confirmationDueAt ?? null,
    deleteAfterAt: row.deleteAfterAt ?? null,
    openReportCount: row.openReportCount ?? 0,
  };
}

async function countOpenReportsByPageIds(
  pageIds: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (pageIds.length === 0) return counts;
  const db = await getDb();
  const rows = await db
    .select({
      pageId: pageReports.pageId,
      count: sql<number>`count(*)::int`,
    })
    .from(pageReports)
    .where(
      and(
        inArray(pageReports.pageId, pageIds),
        inArray(pageReports.status, ["open", "reviewing"])
      )
    )
    .groupBy(pageReports.pageId);
  for (const row of rows) {
    if (row.pageId == null) continue;
    counts.set(row.pageId, Number(row.count) || 0);
  }
  return counts;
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
    sql`${pages.publicCode} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.title} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.lightningAddress} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bolt12Offer} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bolt12Bip353Address} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.silentPaymentAddress} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bip47PaymentCode} ILIKE ${pattern} ESCAPE '\\'`,
    sql`${pages.bip47Paynym} ILIKE ${pattern} ESCAPE '\\'`
  );
}

export async function createPage(input: {
  content: PageContent;
  editKey: string;
  /** Optional client-chosen code (must already be format-valid). */
  publicCode?: string;
  termsVersion: string;
  privacyVersion: string;
}): Promise<PublicPage> {
  const db = await getDb();
  const now = new Date();
  const lifecycle = lifecycleDeadlinesFrom(now);
  const base = {
    id: crypto.randomUUID(),
    legacySlug: null as string | null,
    slug: input.content.slug,
    title: input.content.title,
    intro: input.content.intro,
    links: input.content.links,
    accentColor: normalizeAccentColor(input.content.accentColor),
    lightningAddress: input.content.lightningAddress,
    bolt12Offer: input.content.bolt12Offer,
    bolt12Bip353Address: input.content.bolt12Bip353Address,
    silentPaymentAddress: input.content.silentPaymentAddress,
    bip47Paynym: input.content.bip47Paynym,
    bip47PaymentCode: input.content.bip47PaymentCode,
    showPaymentMethodDetails: input.content.showPaymentMethodDetails !== false,
    editKeyVerifier: editKeyVerifier(input.editKey),
    hallmarkIdentity: hallmarkIdentityFromEditKey(input.editKey),
    status: PAGE_STATUS.active,
    deactivatedAt: null,
    moderationReason: null,
    paymentDetailsConfirmedAt: lifecycle.paymentDetailsConfirmedAt,
    confirmationDueAt: lifecycle.confirmationDueAt,
    deleteAfterAt: lifecycle.deleteAfterAt,
    termsAcceptedAt: now,
    termsVersion: input.termsVersion,
    privacyVersion: input.privacyVersion,
    createdAt: now,
    updatedAt: now,
  };

  let lastError: unknown;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const publicCode =
      attempt === 0 && input.publicCode ? input.publicCode : generatePublicCode();
    const row = { ...base, publicCode };
    try {
      await db.insert(pages).values(row);
      return toPublicPage(row);
    } catch (error) {
      lastError = error;
      if (!isUniqueViolation(error)) throw error;
      // Retry only when public_code collided; edit_key_verifier collision is fatal.
      const message = error && typeof error === "object" && "message" in error
        ? String(error.message).toLowerCase()
        : "";
      if (message.includes("edit_key") || message.includes("verifier")) {
        throw error;
      }
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("Unable to allocate a public page code.");
}

export async function getPageByPublicCode(
  publicCode: string
): Promise<PublicPage | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(pages)
    .where(eq(pages.publicCode, publicCode))
    .limit(1);
  return rows[0] ? toPublicPage(rows[0]) : null;
}

export async function getPageByLegacySlug(
  legacySlug: string
): Promise<PublicPage | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(pages)
    .where(eq(pages.legacySlug, legacySlug))
    .limit(1);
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
  const now = new Date();
  return db.transaction(async (tx) => {
    const updated = await tx
      .update(pages)
      .set({
        slug: content.slug,
        title: content.title,
        intro: content.intro,
        links: content.links,
        accentColor: normalizeAccentColor(content.accentColor),
        lightningAddress: content.lightningAddress,
        bolt12Offer: content.bolt12Offer,
        bolt12Bip353Address: content.bolt12Bip353Address,
        silentPaymentAddress: content.silentPaymentAddress,
        bip47Paynym: content.bip47Paynym,
        bip47PaymentCode: content.bip47PaymentCode,
        showPaymentMethodDetails: content.showPaymentMethodDetails !== false,
        updatedAt: now,
      })
      .where(eq(pages.id, pageId))
      .returning();
    if (!updated[0]) {
      const error = new Error("Page not found.");
      error.name = "NotFoundError";
      throw error;
    }
    await syncLinkVerificationsForPageLinks(pageId, content.links, tx);
    return toPublicPage(updated[0]);
  });
}

export async function deletePage(pageId: string): Promise<void> {
  const db = await getDb();
  await db.delete(linkVerifications).where(eq(linkVerifications.pageId, pageId));
  await db.delete(moderationEvents).where(eq(moderationEvents.pageId, pageId));
  await db.delete(sessions).where(eq(sessions.pageId, pageId));
  await db.delete(pages).where(eq(pages.id, pageId));
}

export class PageLifecycleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PageLifecycleError";
  }
}

/**
 * Explicit payment-details confirmation. Rejects pages whose permanent deletion
 * deadline has already passed (even if cleanup has not run yet).
 */
export async function confirmPaymentDetails(pageId: string): Promise<PublicPage> {
  const db = await getDb();
  const now = new Date();
  const lifecycle = lifecycleDeadlinesFrom(now);
  const updated = await db
    .update(pages)
    .set({
      paymentDetailsConfirmedAt: lifecycle.paymentDetailsConfirmedAt,
      confirmationDueAt: lifecycle.confirmationDueAt,
      deleteAfterAt: lifecycle.deleteAfterAt,
    })
    .where(and(eq(pages.id, pageId), gt(pages.deleteAfterAt, now)))
    .returning();
  if (updated[0]) {
    return toPublicPage(updated[0]);
  }
  const existing = await getPageById(pageId);
  if (!existing) {
    const error = new Error("Page not found.");
    error.name = "NotFoundError";
    throw error;
  }
  throw new PageLifecycleError(
    "This page can no longer be reactivated. The permanent deletion deadline has passed."
  );
}

export type CleanupPagesResult = {
  deleted: number;
  attempted: number;
};

/**
 * Permanently delete pages whose delete_after_at deadline has passed.
 * Each delete is conditioned on delete_after_at <= now so a concurrent
 * confirmation that moved the deadline forward is preserved.
 */
export async function deletePagesPastDeletionDeadline(input?: {
  now?: Date;
  limit?: number;
}): Promise<CleanupPagesResult> {
  const now = input?.now ?? new Date();
  const limit = input?.limit ?? 100;
  const db = await getDb();

  const eligible = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(isNotNull(pages.deleteAfterAt), lte(pages.deleteAfterAt, now)))
    .limit(limit);

  let deleted = 0;
  for (const row of eligible) {
    const removed = await db
      .delete(pages)
      .where(and(eq(pages.id, row.id), lte(pages.deleteAfterAt, now)))
      .returning({ id: pages.id });
    if (removed.length > 0) {
      deleted += 1;
    }
  }

  return { deleted, attempted: eligible.length };
}

export async function listPagesForAdmin(input: {
  q?: string;
  status?: AdminStatusFilter;
}): Promise<AdminPageSummary[]> {
  const db = await getDb();
  const filters = [];
  const now = new Date();
  if (input.status === PAGE_STATUS.deactivated) {
    filters.push(eq(pages.status, PAGE_STATUS.deactivated));
  } else if (input.status === PAGE_STATUS.active) {
    filters.push(eq(pages.status, PAGE_STATUS.active));
    filters.push(
      and(isNotNull(pages.confirmationDueAt), gt(pages.confirmationDueAt, now))
    );
  } else if (input.status === "expired") {
    filters.push(eq(pages.status, PAGE_STATUS.active));
    filters.push(
      and(isNotNull(pages.confirmationDueAt), lte(pages.confirmationDueAt, now))
    );
  }
  const query = input.q?.trim();
  if (query) {
    filters.push(adminSearchCondition(query));
  }
  const rows = await db
    .select({
      id: pages.id,
      publicCode: pages.publicCode,
      slug: pages.slug,
      title: pages.title,
      createdAt: pages.createdAt,
      updatedAt: pages.updatedAt,
      status: pages.status,
      paymentDetailsConfirmedAt: pages.paymentDetailsConfirmedAt,
      confirmationDueAt: pages.confirmationDueAt,
      deleteAfterAt: pages.deleteAfterAt,
    })
    .from(pages)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(pages.createdAt));
  const openCounts = await countOpenReportsByPageIds(rows.map((row) => row.id));
  return rows.map((row) =>
    toAdminSummary({
      ...row,
      openReportCount: openCounts.get(row.id) ?? 0,
    })
  );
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

export type BulkModerationResult = {
  updatedIds: string[];
  skippedIds: string[];
};

export async function bulkDeactivatePages(ids: string[]): Promise<BulkModerationResult> {
  return bulkSetPageStatus({
    ids,
    expectedStatus: PAGE_STATUS.active,
    nextStatus: PAGE_STATUS.deactivated,
    action: "deactivated",
  });
}

export async function bulkReactivatePages(ids: string[]): Promise<BulkModerationResult> {
  return bulkSetPageStatus({
    ids,
    expectedStatus: PAGE_STATUS.deactivated,
    nextStatus: PAGE_STATUS.active,
    action: "reactivated",
  });
}

async function bulkSetPageStatus(input: {
  ids: string[];
  expectedStatus: "active" | "deactivated";
  nextStatus: "active" | "deactivated";
  action: ModerationAction;
}): Promise<BulkModerationResult> {
  const uniqueIds = [...new Set(input.ids.filter((id) => typeof id === "string" && id.length > 0))];
  if (uniqueIds.length === 0) {
    return { updatedIds: [], skippedIds: [] };
  }

  const db = await getDb();
  const now = new Date();
  const fields =
    input.nextStatus === PAGE_STATUS.deactivated
      ? {
          status: PAGE_STATUS.deactivated,
          deactivatedAt: now,
          moderationReason: null as string | null,
        }
      : {
          status: PAGE_STATUS.active,
          deactivatedAt: null,
          moderationReason: null,
        };

  return db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: pages.id, status: pages.status })
      .from(pages)
      .where(inArray(pages.id, uniqueIds));

    if (existing.length !== uniqueIds.length) {
      const error = new Error("Page not found.");
      error.name = "NotFoundError";
      throw error;
    }

    const toUpdate = existing
      .filter((row) => row.status === input.expectedStatus)
      .map((row) => row.id);
    const skippedIds = existing
      .filter((row) => row.status !== input.expectedStatus)
      .map((row) => row.id);

    if (toUpdate.length === 0) {
      return { updatedIds: [], skippedIds };
    }

    const updated = await tx
      .update(pages)
      .set(fields)
      .where(and(inArray(pages.id, toUpdate), eq(pages.status, input.expectedStatus)))
      .returning({ id: pages.id });

    const updatedIds = updated.map((row) => row.id);
    if (updatedIds.length > 0) {
      await tx.insert(moderationEvents).values(
        updatedIds.map((pageId) => ({
          id: crypto.randomUUID(),
          pageId,
          action: input.action,
          reason: null,
          createdAt: now,
        }))
      );
    }

    return { updatedIds, skippedIds };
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

function asProvider(value: string): LinkVerificationProvider | null {
  if (value === "github" || value === "domain") return value;
  return null;
}

function asStatus(value: string): LinkVerificationStatus {
  return value === "verified" ? "verified" : "unverified";
}

function asMethod(value: string | null): LinkVerificationMethod | null {
  if (
    value === "profile_link" ||
    value === "gist" ||
    value === "bio" ||
    value === "readme" ||
    value === "dns_txt" ||
    value === "well_known"
  ) {
    return value;
  }
  return null;
}

function toLinkVerificationView(
  row: typeof linkVerifications.$inferSelect
): LinkVerificationView | null {
  const provider = asProvider(row.provider);
  if (!provider) return null;
  return {
    linkUrl: row.linkUrl,
    provider,
    status: asStatus(row.status),
    method: asMethod(row.method),
    subjectLogin: row.subjectLogin,
    verifiedAt: row.verifiedAt,
    lastCheckedAt: row.lastCheckedAt,
  };
}

function toLinkVerificationManageView(
  row: typeof linkVerifications.$inferSelect
): LinkVerificationManageView | null {
  const base = toLinkVerificationView(row);
  if (!base) return null;
  return { ...base, proofToken: row.proofToken };
}

/**
 * Drop verifications whose URL is no longer on the page (or no longer eligible
 * for that provider — e.g. not a GitHub profile / not a custom domain).
 */
type DbExecutor = Pick<Awaited<ReturnType<typeof getDb>>, "select" | "delete">;

export async function syncLinkVerificationsForPageLinks(
  pageId: string,
  links: ExternalLink[],
  executor?: DbExecutor
): Promise<void> {
  const keep = new Set<string>();
  for (const link of links) {
    const github = canonicalGithubProfileUrl(link.url);
    if (github) keep.add(github);
    const domain = canonicalDomainLinkUrl(link.url);
    if (domain) keep.add(domain);
  }
  const db = executor ?? (await getDb());
  const existing = await db
    .select()
    .from(linkVerifications)
    .where(eq(linkVerifications.pageId, pageId));
  const staleIds = existing
    .filter((row) => !keep.has(row.linkUrl))
    .map((row) => row.id);
  if (staleIds.length === 0) return;
  await db.delete(linkVerifications).where(inArray(linkVerifications.id, staleIds));
}

export async function listLinkVerificationsForPage(
  pageId: string
): Promise<LinkVerificationView[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(linkVerifications)
    .where(
      and(
        eq(linkVerifications.pageId, pageId),
        eq(linkVerifications.status, "verified")
      )
    );
  return rows.flatMap((row) => {
    const view = toLinkVerificationView(row);
    return view ? [view] : [];
  });
}

/** All verification rows for a page (verified + unverified), without proof tokens. */
export async function listLinkVerificationsForAdmin(
  pageId: string
): Promise<LinkVerificationView[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(linkVerifications)
    .where(eq(linkVerifications.pageId, pageId));
  return rows.flatMap((row) => {
    const view = toLinkVerificationView(row);
    return view ? [view] : [];
  });
}

export async function listLinkVerificationsForManage(
  pageId: string
): Promise<LinkVerificationManageView[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(linkVerifications)
    .where(eq(linkVerifications.pageId, pageId));
  return rows.flatMap((row) => {
    const view = toLinkVerificationManageView(row);
    return view ? [view] : [];
  });
}

export async function getLinkVerificationRow(input: {
  pageId: string;
  provider: LinkVerificationProvider;
  linkUrl: string;
}) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(linkVerifications)
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, input.provider),
        eq(linkVerifications.linkUrl, input.linkUrl)
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Ensure a proof token exists for this page + GitHub profile URL.
 * Does not mark verified; creators publish the token then call check.
 */
export async function prepareGithubLinkVerification(input: {
  pageId: string;
  publicCode: string;
  linkUrl: string;
}): Promise<LinkVerificationManageView> {
  const canonical = canonicalGithubProfileUrl(input.linkUrl);
  if (!canonical) {
    const error = new Error(
      "Only personal GitHub profile URLs can be verified."
    );
    error.name = "ValidationError";
    throw error;
  }

  const existing = await getLinkVerificationRow({
    pageId: input.pageId,
    provider: "github",
    linkUrl: canonical,
  });
  if (existing) {
    const view = toLinkVerificationManageView(existing);
    if (!view) throw new Error("Invalid verification row.");
    return view;
  }

  const now = new Date();
  const row = {
    id: crypto.randomUUID(),
    pageId: input.pageId,
    provider: "github",
    linkUrl: canonical,
    status: "unverified",
    method: null as string | null,
    proofToken: generateLinkProofToken(input.publicCode),
    subjectId: null as string | null,
    subjectLogin: null as string | null,
    verifiedAt: null as Date | null,
    lastCheckedAt: null as Date | null,
    lastError: null as string | null,
    createdAt: now,
    updatedAt: now,
  };
  const db = await getDb();
  try {
    await db.insert(linkVerifications).values(row);
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const raced = await getLinkVerificationRow({
      pageId: input.pageId,
      provider: "github",
      linkUrl: canonical,
    });
    if (!raced) throw error;
    const view = toLinkVerificationManageView(raced);
    if (!view) throw new Error("Invalid verification row.");
    return view;
  }
  const view = toLinkVerificationManageView(row);
  if (!view) throw new Error("Invalid verification row.");
  return view;
}

export async function markGithubLinkVerified(input: {
  pageId: string;
  linkUrl: string;
  method: LinkVerificationMethod;
  subjectId: string;
  subjectLogin: string;
}): Promise<LinkVerificationManageView> {
  const canonical = canonicalGithubProfileUrl(input.linkUrl);
  if (!canonical) {
    const error = new Error("Invalid GitHub profile URL.");
    error.name = "ValidationError";
    throw error;
  }
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      status: "verified",
      method: input.method,
      subjectId: input.subjectId,
      subjectLogin: input.subjectLogin,
      // Preserve the first successful verification; rechecks only refresh lastCheckedAt.
      verifiedAt: sql`COALESCE(${linkVerifications.verifiedAt}, ${now})`,
      lastCheckedAt: now,
      lastError: null,
      updatedAt: now,
      // Keep link_url aligned with the account we actually checked.
      linkUrl: canonical,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "github"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) {
    const error = new Error("Prepare verification before checking.");
    error.name = "NotFoundError";
    throw error;
  }
  const view = toLinkVerificationManageView(row);
  if (!view) throw new Error("Invalid verification row.");
  return view;
}

export async function markGithubLinkUnverified(input: {
  pageId: string;
  linkUrl: string;
  error: string;
}): Promise<LinkVerificationManageView | null> {
  const canonical = canonicalGithubProfileUrl(input.linkUrl);
  if (!canonical) return null;
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      status: "unverified",
      method: null,
      subjectId: null,
      subjectLogin: null,
      verifiedAt: null,
      lastCheckedAt: now,
      lastError: input.error.slice(0, 500),
      updatedAt: now,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "github"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) return null;
  return toLinkVerificationManageView(row);
}

/**
 * Record an inconclusive check attempt (rate limit / transport error) without
 * clearing a verified badge.
 */
export async function touchGithubLinkCheckAttempt(input: {
  pageId: string;
  linkUrl: string;
  error: string;
}): Promise<LinkVerificationManageView | null> {
  const canonical = canonicalGithubProfileUrl(input.linkUrl);
  if (!canonical) return null;
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      lastCheckedAt: now,
      lastError: input.error.slice(0, 500),
      updatedAt: now,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "github"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) return null;
  return toLinkVerificationManageView(row);
}

export type RecheckLinkVerificationsResult = {
  checked: number;
  downgraded: number;
  stillVerified: number;
  inconclusive: number;
  attempted: number;
};

/**
 * Re-check verified GitHub proofs that have not been checked recently.
 * Downgrades when the proof token is no longer present.
 */
export async function listGithubVerificationsDueForRecheck(input?: {
  now?: Date;
  limit?: number;
}): Promise<(typeof linkVerifications.$inferSelect)[]> {
  return listProviderVerificationsDueForRecheck("github", input);
}

/**
 * Re-check verified domain proofs that have not been checked recently.
 */
export async function listDomainVerificationsDueForRecheck(input?: {
  now?: Date;
  limit?: number;
}): Promise<(typeof linkVerifications.$inferSelect)[]> {
  return listProviderVerificationsDueForRecheck("domain", input);
}

async function listProviderVerificationsDueForRecheck(
  provider: LinkVerificationProvider,
  input?: {
    now?: Date;
    limit?: number;
  }
): Promise<(typeof linkVerifications.$inferSelect)[]> {
  const now = input?.now ?? new Date();
  const limit = input?.limit ?? 50;
  const cutoff = new Date(now.getTime() - LINK_VERIFICATION_RECHECK_MS);
  const db = await getDb();
  return db
    .select()
    .from(linkVerifications)
    .where(
      and(
        eq(linkVerifications.provider, provider),
        eq(linkVerifications.status, "verified"),
        or(
          isNull(linkVerifications.lastCheckedAt),
          lte(linkVerifications.lastCheckedAt, cutoff)
        )
      )
    )
    .orderBy(asc(linkVerifications.lastCheckedAt))
    .limit(limit);
}

/**
 * Ensure a proof token exists for this page + domain hostname.
 * Does not mark verified; creators publish the token then call check.
 */
export async function prepareDomainLinkVerification(input: {
  pageId: string;
  publicCode: string;
  linkUrl: string;
}): Promise<LinkVerificationManageView> {
  const canonical = canonicalDomainLinkUrl(input.linkUrl);
  if (!canonical) {
    const error = new Error(
      "Only custom website URLs can be verified this way (for example https://example.com)."
    );
    error.name = "ValidationError";
    throw error;
  }

  const existing = await getLinkVerificationRow({
    pageId: input.pageId,
    provider: "domain",
    linkUrl: canonical,
  });
  if (existing) {
    const view = toLinkVerificationManageView(existing);
    if (!view) throw new Error("Invalid verification row.");
    return view;
  }

  const now = new Date();
  const row = {
    id: crypto.randomUUID(),
    pageId: input.pageId,
    provider: "domain",
    linkUrl: canonical,
    status: "unverified",
    method: null as string | null,
    proofToken: generateLinkProofToken(input.publicCode),
    subjectId: null as string | null,
    subjectLogin: null as string | null,
    verifiedAt: null as Date | null,
    lastCheckedAt: null as Date | null,
    lastError: null as string | null,
    createdAt: now,
    updatedAt: now,
  };
  const db = await getDb();
  try {
    await db.insert(linkVerifications).values(row);
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const raced = await getLinkVerificationRow({
      pageId: input.pageId,
      provider: "domain",
      linkUrl: canonical,
    });
    if (!raced) throw error;
    const view = toLinkVerificationManageView(raced);
    if (!view) throw new Error("Invalid verification row.");
    return view;
  }
  const view = toLinkVerificationManageView(row);
  if (!view) throw new Error("Invalid verification row.");
  return view;
}

export async function markDomainLinkVerified(input: {
  pageId: string;
  linkUrl: string;
  method: Extract<LinkVerificationMethod, "dns_txt" | "well_known">;
  hostname: string;
}): Promise<LinkVerificationManageView> {
  const canonical = canonicalDomainLinkUrl(input.linkUrl);
  if (!canonical) {
    const error = new Error("Invalid domain URL.");
    error.name = "ValidationError";
    throw error;
  }
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      status: "verified",
      method: input.method,
      subjectId: input.hostname,
      subjectLogin: input.hostname,
      // Preserve the first successful verification; rechecks only refresh lastCheckedAt.
      verifiedAt: sql`COALESCE(${linkVerifications.verifiedAt}, ${now})`,
      lastCheckedAt: now,
      lastError: null,
      updatedAt: now,
      linkUrl: canonical,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "domain"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) {
    const error = new Error("Prepare verification before checking.");
    error.name = "NotFoundError";
    throw error;
  }
  const view = toLinkVerificationManageView(row);
  if (!view) throw new Error("Invalid verification row.");
  return view;
}

export async function markDomainLinkUnverified(input: {
  pageId: string;
  linkUrl: string;
  error: string;
}): Promise<LinkVerificationManageView | null> {
  const canonical = canonicalDomainLinkUrl(input.linkUrl);
  if (!canonical) return null;
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      status: "unverified",
      method: null,
      subjectId: null,
      subjectLogin: null,
      verifiedAt: null,
      lastCheckedAt: now,
      lastError: input.error.slice(0, 500),
      updatedAt: now,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "domain"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) return null;
  return toLinkVerificationManageView(row);
}

export async function touchDomainLinkCheckAttempt(input: {
  pageId: string;
  linkUrl: string;
  error: string;
}): Promise<LinkVerificationManageView | null> {
  const canonical = canonicalDomainLinkUrl(input.linkUrl);
  if (!canonical) return null;
  const now = new Date();
  const db = await getDb();
  const updated = await db
    .update(linkVerifications)
    .set({
      lastCheckedAt: now,
      lastError: input.error.slice(0, 500),
      updatedAt: now,
    })
    .where(
      and(
        eq(linkVerifications.pageId, input.pageId),
        eq(linkVerifications.provider, "domain"),
        eq(linkVerifications.linkUrl, canonical)
      )
    )
    .returning();
  const row = updated[0];
  if (!row) return null;
  return toLinkVerificationManageView(row);
}

function normalizeReportReason(value: string): ReportReason {
  if (!isReportReason(value)) {
    throw new Error(`Unknown report reason: ${value}`);
  }
  return value;
}

function normalizeReportStatus(value: string): ReportStatus {
  if (!isReportStatus(value)) {
    throw new Error(`Unknown report status: ${value}`);
  }
  return value;
}

function toPageReport(row: typeof pageReports.$inferSelect): PageReport {
  return {
    id: row.id,
    pageId: row.pageId,
    pagePublicCode: row.pagePublicCode,
    pageSlug: row.pageSlug,
    pageTitle: row.pageTitle,
    reason: normalizeReportReason(row.reason),
    description: row.description,
    reporterEmail: row.reporterEmail,
    identityProofUrl: row.identityProofUrl,
    status: normalizeReportStatus(row.status),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toAdminPageReportSummary(row: {
  report: typeof pageReports.$inferSelect;
  livePublicCode: string | null;
  liveSlug: string | null;
  liveTitle: string | null;
  liveStatus: string | null;
}): AdminPageReportSummary {
  const report = toPageReport(row.report);
  const pageMissing = row.liveStatus == null;
  return {
    ...report,
    // Prefer live page identity when present; fall back to the immutable snapshot.
    publicCode: row.livePublicCode ?? report.pagePublicCode,
    slug: row.liveSlug ?? report.pageSlug,
    pageTitle: row.liveTitle ?? report.pageTitle,
    pageStatus: pageMissing ? "deleted" : normalizePageStatus(row.liveStatus),
  };
}

export async function createPageReport(input: {
  pageId: string;
  pagePublicCode: string;
  pageSlug: string;
  pageTitle: string;
  reason: ReportReason;
  description: string;
  reporterEmail: string | null;
  identityProofUrl: string | null;
}): Promise<PageReport> {
  const db = await getDb();
  const now = new Date();
  const row = {
    id: crypto.randomUUID(),
    pageId: input.pageId,
    pagePublicCode: input.pagePublicCode,
    pageSlug: input.pageSlug,
    pageTitle: input.pageTitle,
    reason: input.reason,
    description: input.description,
    reporterEmail: input.reporterEmail,
    identityProofUrl: input.identityProofUrl,
    status: "open" as const,
    createdAt: now,
    updatedAt: now,
  };
  await db.insert(pageReports).values(row);
  return toPageReport(row);
}

export async function listPageReportsForAdmin(input?: {
  status?: AdminReportStatusFilter;
}): Promise<AdminPageReportSummary[]> {
  const db = await getDb();
  const status = input?.status ?? "all";
  const base = db
    .select({
      report: pageReports,
      livePublicCode: pages.publicCode,
      liveSlug: pages.slug,
      liveTitle: pages.title,
      liveStatus: pages.status,
    })
    .from(pageReports)
    .leftJoin(pages, eq(pageReports.pageId, pages.id));
  const rows =
    status === "all"
      ? await base.orderBy(desc(pageReports.createdAt))
      : await base
          .where(eq(pageReports.status, status))
          .orderBy(desc(pageReports.createdAt));
  return rows.map(toAdminPageReportSummary);
}

export async function listPageReportsForPage(
  pageId: string
): Promise<PageReport[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(pageReports)
    .where(eq(pageReports.pageId, pageId))
    .orderBy(desc(pageReports.createdAt));
  return rows.map(toPageReport);
}

export async function getPageReportForAdmin(
  id: string
): Promise<AdminPageReportSummary | null> {
  const db = await getDb();
  const rows = await db
    .select({
      report: pageReports,
      livePublicCode: pages.publicCode,
      liveSlug: pages.slug,
      liveTitle: pages.title,
      liveStatus: pages.status,
    })
    .from(pageReports)
    .leftJoin(pages, eq(pageReports.pageId, pages.id))
    .where(eq(pageReports.id, id))
    .limit(1);
  const row = rows[0];
  return row ? toAdminPageReportSummary(row) : null;
}

export async function updatePageReportStatus(
  id: string,
  status: ReportStatus
): Promise<AdminPageReportSummary> {
  const db = await getDb();
  const now = new Date();
  const updated = await db
    .update(pageReports)
    .set({ status, updatedAt: now })
    .where(eq(pageReports.id, id))
    .returning({ id: pageReports.id });
  if (updated.length === 0) {
    const error = new Error("Report not found.");
    error.name = "NotFoundError";
    throw error;
  }
  const result = await getPageReportForAdmin(id);
  if (!result) {
    const error = new Error("Report not found.");
    error.name = "NotFoundError";
    throw error;
  }
  return result;
}
