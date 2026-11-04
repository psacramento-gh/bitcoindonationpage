import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateEditKey } from "@/lib/crypto";
import { getDb, resetDbCacheForTests } from "@/lib/db";
import {
  confirmPaymentDetails,
  createPage,
  createSessionRecord,
  deactivatePage,
  deletePagesPastDeletionDeadline,
  getAdminPage,
  getPageById,
  listPagesForAdmin,
  PageLifecycleError,
  reactivatePage,
  updatePage,
} from "@/lib/db/queries";
import { pages, sessions } from "@/lib/db/schema";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import { addCalendarMonthsUtc, lifecycleDeadlinesFrom } from "@/lib/page-lifecycle";
import type { PageContent } from "@/lib/types";

const dataDir = mkdtempSync(join(tmpdir(), "bdp-lifecycle-"));

function content(overrides: Partial<PageContent> = {}): PageContent {
  return {
    slug: "lifecycle",
    title: "Lifecycle page",
    intro: "Keep confirmation current",
    links: [],
    accentColor: "blue",
    lightningAddress: "life@wallet.example",
    bolt12Offer: null,
    bolt12Bip353Address: null,
    silentPaymentAddress: null,
    bip47Paynym: null,
    bip47PaymentCode: null,
    showPaymentMethodDetails: true,
    ...overrides,
  };
}

beforeAll(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.DATABASE_URL_UNPOOLED;
  process.env.PGLITE_DATA_DIR = dataDir;
  await prepareTestDatabase();
});

afterAll(() => {
  resetDbCacheForTests();
  rmSync(dataDir, { recursive: true, force: true });
});

async function setLifecycle(
  pageId: string,
  values: {
    paymentDetailsConfirmedAt: Date | null;
    confirmationDueAt: Date;
    deleteAfterAt: Date;
  }
) {
  const db = await getDb();
  await db
    .update(pages)
    .set({
      paymentDetailsConfirmedAt: values.paymentDetailsConfirmedAt,
      confirmationDueAt: values.confirmationDueAt,
      deleteAfterAt: values.deleteAfterAt,
    })
    .where(eq(pages.id, pageId));
}

describe("page lifecycle queries", () => {
  it("sets confirmation and deletion deadlines on create", async () => {
    const before = Date.now();
    const page = await createPage({
      content: content({ slug: "new-deadlines", lightningAddress: "new@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const after = Date.now();

    expect(page.paymentDetailsConfirmedAt).toBeInstanceOf(Date);
    expect(page.confirmationDueAt).toBeInstanceOf(Date);
    expect(page.deleteAfterAt).toBeInstanceOf(Date);

    const confirmedAt = page.paymentDetailsConfirmedAt!;
    expect(confirmedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(confirmedAt.getTime()).toBeLessThanOrEqual(after);

    const expected = lifecycleDeadlinesFrom(confirmedAt);
    expect(page.confirmationDueAt!.toISOString()).toBe(
      expected.confirmationDueAt.toISOString()
    );
    expect(page.deleteAfterAt!.toISOString()).toBe(expected.deleteAfterAt.toISOString());
  });

  it("does not treat ordinary edits as confirmation", async () => {
    const page = await createPage({
      content: content({ slug: "edit-no-confirm", lightningAddress: "edit@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const original = {
      paymentDetailsConfirmedAt: page.paymentDetailsConfirmedAt,
      confirmationDueAt: page.confirmationDueAt,
      deleteAfterAt: page.deleteAfterAt,
    };

    const updated = await updatePage(page.id, {
      ...content({
        slug: "edit-no-confirm",
        title: "Renamed",
        lightningAddress: "edit@wallet.example",
      }),
    });

    expect(updated.title).toBe("Renamed");
    expect(updated.paymentDetailsConfirmedAt?.toISOString()).toBe(
      original.paymentDetailsConfirmedAt?.toISOString()
    );
    expect(updated.confirmationDueAt?.toISOString()).toBe(
      original.confirmationDueAt?.toISOString()
    );
    expect(updated.deleteAfterAt?.toISOString()).toBe(
      original.deleteAfterAt?.toISOString()
    );
  });

  it("resets both deadlines on explicit confirmation", async () => {
    const page = await createPage({
      content: content({ slug: "confirm-reset", lightningAddress: "confirm@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const oldDue = addCalendarMonthsUtc(new Date(), -1);
    await setLifecycle(page.id, {
      paymentDetailsConfirmedAt: addCalendarMonthsUtc(new Date(), -13),
      confirmationDueAt: oldDue,
      deleteAfterAt: addCalendarMonthsUtc(new Date(), 5),
    });

    const confirmed = await confirmPaymentDetails(page.id);
    expect(confirmed.confirmationDueAt!.getTime()).toBeGreaterThan(oldDue.getTime());
    expect(confirmed.deleteAfterAt!.getTime()).toBeGreaterThan(
      addCalendarMonthsUtc(new Date(), 5).getTime() - 60_000
    );
    const expected = lifecycleDeadlinesFrom(confirmed.paymentDetailsConfirmedAt!);
    expect(confirmed.confirmationDueAt!.toISOString()).toBe(
      expected.confirmationDueAt.toISOString()
    );
    expect(confirmed.deleteAfterAt!.toISOString()).toBe(expected.deleteAfterAt.toISOString());
  });

  it("rejects confirmation after the permanent deletion deadline", async () => {
    const page = await createPage({
      content: content({ slug: "too-late", lightningAddress: "late@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await setLifecycle(page.id, {
      paymentDetailsConfirmedAt: addCalendarMonthsUtc(new Date(), -19),
      confirmationDueAt: addCalendarMonthsUtc(new Date(), -7),
      deleteAfterAt: addCalendarMonthsUtc(new Date(), -1),
    });

    await expect(confirmPaymentDetails(page.id)).rejects.toBeInstanceOf(PageLifecycleError);
    const stillThere = await getPageById(page.id);
    expect(stillThere).not.toBeNull();
  });

  it("does not bypass administrative deactivation through confirmation", async () => {
    const page = await createPage({
      content: content({ slug: "mod-confirm", lightningAddress: "mod@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await deactivatePage(page.id, "Spam");
    const confirmed = await confirmPaymentDetails(page.id);
    expect(confirmed.status).toBe("deactivated");

    const admin = await getAdminPage(page.id);
    expect(admin?.events.map((event) => event.action)).toEqual(["deactivated"]);
    expect(admin?.status).toBe("deactivated");

    const restored = await reactivatePage(page.id);
    expect(restored.status).toBe("active");
    expect(restored.confirmationDueAt?.toISOString()).toBe(
      confirmed.confirmationDueAt?.toISOString()
    );
  });

  it("filters expired pages for admin without changing moderation status", async () => {
    const active = await createPage({
      content: content({ slug: "admin-active", lightningAddress: "a1@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const expired = await createPage({
      content: content({ slug: "admin-expired", lightningAddress: "a2@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await setLifecycle(expired.id, {
      paymentDetailsConfirmedAt: addCalendarMonthsUtc(new Date(), -13),
      confirmationDueAt: addCalendarMonthsUtc(new Date(), -1),
      deleteAfterAt: addCalendarMonthsUtc(new Date(), 5),
    });

    const expiredRows = await listPagesForAdmin({ status: "expired" });
    expect(expiredRows.some((row) => row.id === expired.id)).toBe(true);
    expect(expiredRows.every((row) => row.status === "active")).toBe(true);
    expect(expiredRows.some((row) => row.id === active.id)).toBe(false);

    const activeRows = await listPagesForAdmin({ status: "active" });
    expect(activeRows.some((row) => row.id === active.id)).toBe(true);
    expect(activeRows.some((row) => row.id === expired.id)).toBe(false);
  });

  it("permanently deletes pages past the deletion deadline including sessions", async () => {
    const page = await createPage({
      content: content({ slug: "cleanup-me", lightningAddress: "clean@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await createSessionRecord({
      pageId: page.id,
      tokenHash: "cleanup-session-hash",
      expiresAt: addCalendarMonthsUtc(new Date(), 1),
    });
    await setLifecycle(page.id, {
      paymentDetailsConfirmedAt: addCalendarMonthsUtc(new Date(), -19),
      confirmationDueAt: addCalendarMonthsUtc(new Date(), -7),
      deleteAfterAt: addCalendarMonthsUtc(new Date(), -1),
    });

    const result = await deletePagesPastDeletionDeadline({ now: new Date(), limit: 50 });
    expect(result.deleted).toBeGreaterThanOrEqual(1);
    expect(await getPageById(page.id)).toBeNull();

    const db = await getDb();
    const leftoverSessions = await db
      .select()
      .from(sessions)
      .where(eq(sessions.pageId, page.id));
    expect(leftoverSessions).toHaveLength(0);
  });

  it("does not delete a page renewed before cleanup runs", async () => {
    const page = await createPage({
      content: content({ slug: "race-safe", lightningAddress: "race@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const originalDeleteAfter = new Date(Date.now() + 60_000);
    await setLifecycle(page.id, {
      paymentDetailsConfirmedAt: addCalendarMonthsUtc(new Date(), -13),
      confirmationDueAt: addCalendarMonthsUtc(new Date(), -1),
      deleteAfterAt: originalDeleteAfter,
    });

    const confirmed = await confirmPaymentDetails(page.id);
    expect(confirmed.deleteAfterAt!.getTime()).toBeGreaterThan(originalDeleteAfter.getTime());

    const cleanupNow = new Date(originalDeleteAfter.getTime() + 1);
    const result = await deletePagesPastDeletionDeadline({
      now: cleanupNow,
      limit: 50,
    });
    expect(await getPageById(page.id)).not.toBeNull();
    expect(result.deleted).toBe(0);
  });

  it("is safe to retry cleanup when nothing is eligible", async () => {
    const farFuture = addCalendarMonthsUtc(new Date(), 24);
    const result = await deletePagesPastDeletionDeadline({
      now: new Date(0),
      limit: 10,
    });
    expect(result.attempted).toBe(0);
    expect(result.deleted).toBe(0);

    const again = await deletePagesPastDeletionDeadline({
      now: new Date(0),
      limit: 10,
    });
    expect(again.attempted).toBe(0);
    expect(again.deleted).toBe(0);
    expect(farFuture.getTime()).toBeGreaterThan(Date.now());
  });
});
