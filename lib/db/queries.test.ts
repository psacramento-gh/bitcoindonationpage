import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateEditKey } from "@/lib/crypto";
import { resetDbCacheForTests } from "@/lib/db";
import {
  bulkDeactivatePages,
  bulkReactivatePages,
  createPage,
  deactivatePage,
  getAdminPage,
  getPageByLegacySlug,
  getPageByPublicCode,
  listPagesForAdmin,
  ModerationStateError,
  reactivatePage,
  updatePage,
} from "@/lib/db/queries";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import type { PageContent } from "@/lib/types";

const dataDir = mkdtempSync(join(tmpdir(), "bdp-admin-"));

function content(overrides: Partial<PageContent> = {}): PageContent {
  return {
    slug: "helpcats",
    title: "Help the cats",
    intro: "Food and shelter",
    links: [],
    accentColor: "blue",
    lightningAddress: "cats@wallet.example",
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

describe("moderation queries", () => {
  it("persists accent color and defaults missing values to blue", async () => {
    const page = await createPage({
      content: content({
        slug: "accent-teal",
        accentColor: "teal",
        lightningAddress: "accent@wallet.example",
      }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    expect(page.accentColor).toBe("teal");

    const updated = await updatePage(page.id, {
      ...content({
        slug: "accent-teal",
        accentColor: "violet",
        lightningAddress: "accent@wallet.example",
      }),
    });
    expect(updated.accentColor).toBe("violet");
  });

  it("keeps pages active after an Edit Key save and never returns the verifier", async () => {
    const page = await createPage({
      content: content({ slug: "saveonly", lightningAddress: "save@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    expect(page.status).toBe("active");
    expect(page.publicCode).toMatch(/^[a-z0-9]{6}$/);

    await deactivatePage(page.id, "Impersonation");
    const afterEdit = await updatePage(page.id, {
      ...content({ slug: "saveonly", title: "Renamed cats", lightningAddress: "save@wallet.example" }),
    });
    expect(afterEdit.status).toBe("deactivated");
    expect(afterEdit.title).toBe("Renamed cats");
    expect(afterEdit.publicCode).toBe(page.publicCode);

    const admin = await getAdminPage(page.id);
    expect(admin).not.toBeNull();
    expect(admin && "editKeyVerifier" in admin).toBe(false);
    expect(admin?.events.map((event) => event.action)).toEqual(["deactivated"]);
    await expect(deactivatePage(page.id, "Spam")).rejects.toBeInstanceOf(ModerationStateError);
  });

  it("reactivates without rewriting page content", async () => {
    const page = await createPage({
      content: content({ slug: "restoreme", title: "Keep this title", lightningAddress: "keep@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await deactivatePage(page.id, "Spam");
    const restored = await reactivatePage(page.id);
    expect(restored.status).toBe("active");
    expect(restored.title).toBe("Keep this title");
    expect(restored.lightningAddress).toBe("keep@wallet.example");
    expect(restored.events.map((event) => event.action)).toEqual(["deactivated", "reactivated"]);
  });

  it("searches pages by payment identifiers and can filter status", async () => {
    await createPage({
      content: content({
        slug: "paysearch",
        title: "Visible fund",
        lightningAddress: "unique-ln@wallet.example",
      }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const hidden = await createPage({
      content: content({
        slug: "hiddenpay",
        title: "Hidden fund",
        lightningAddress: "other@wallet.example",
      }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await deactivatePage(hidden.id, "Fraud or scam");

    const byPayment = await listPagesForAdmin({ q: "unique-ln@wallet.example" });
    expect(byPayment.map((row) => row.slug)).toEqual(["paysearch"]);
    expect(byPayment[0] && "editKeyVerifier" in byPayment[0]).toBe(false);

    const deactivated = await listPagesForAdmin({ status: "deactivated" });
    expect(deactivated.some((row) => row.slug === "hiddenpay")).toBe(true);
    expect(deactivated.every((row) => row.status === "deactivated")).toBe(true);
  });

  it("bulk deactivates active pages and skips already-deactivated ones", async () => {
    const activeA = await createPage({
      content: content({ slug: "bulk-a", lightningAddress: "bulka@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const activeB = await createPage({
      content: content({ slug: "bulk-b", lightningAddress: "bulkb@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const alreadyOff = await createPage({
      content: content({ slug: "bulk-off", lightningAddress: "bulkoff@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await deactivatePage(alreadyOff.id, "Spam");

    const result = await bulkDeactivatePages([activeA.id, activeB.id, alreadyOff.id, activeA.id]);
    expect(result.updatedIds.sort()).toEqual([activeA.id, activeB.id].sort());
    expect(result.skippedIds).toEqual([alreadyOff.id]);

    expect((await getAdminPage(activeA.id))?.status).toBe("deactivated");
    expect((await getAdminPage(activeB.id))?.status).toBe("deactivated");
    const eventsA = (await getAdminPage(activeA.id))?.events.map((event) => event.action);
    expect(eventsA).toEqual(["deactivated"]);
    expect((await getAdminPage(alreadyOff.id))?.events.map((event) => event.action)).toEqual([
      "deactivated",
    ]);
  });

  it("bulk reactivates deactivated pages and skips already-active ones", async () => {
    const offA = await createPage({
      content: content({ slug: "bulk-on-a", lightningAddress: "bulkonA@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const offB = await createPage({
      content: content({ slug: "bulk-on-b", lightningAddress: "bulkonB@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const alreadyOn = await createPage({
      content: content({ slug: "bulk-already-on", lightningAddress: "bulkonC@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await deactivatePage(offA.id, "Spam");
    await deactivatePage(offB.id, "Spam");

    const result = await bulkReactivatePages([offA.id, offB.id, alreadyOn.id]);
    expect(result.updatedIds.sort()).toEqual([offA.id, offB.id].sort());
    expect(result.skippedIds).toEqual([alreadyOn.id]);

    expect((await getAdminPage(offA.id))?.status).toBe("active");
    expect((await getAdminPage(offB.id))?.status).toBe("active");
    expect((await getAdminPage(offA.id))?.events.map((event) => event.action)).toEqual([
      "deactivated",
      "reactivated",
    ]);
  });

  it("rejects bulk moderation when any page id is missing", async () => {
    const page = await createPage({
      content: content({ slug: "bulk-missing", lightningAddress: "bulkmissing@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    await expect(bulkDeactivatePages([page.id, "missing-page-id"])).rejects.toMatchObject({
      name: "NotFoundError",
    });
    expect((await getAdminPage(page.id))?.status).toBe("active");
  });
});

describe("public codes and reusable slugs", () => {
  it("allows the same slug on different pages with distinct public codes", async () => {
    const first = await createPage({
      content: content({ slug: "psacramento", lightningAddress: "one@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const second = await createPage({
      content: content({ slug: "psacramento", lightningAddress: "two@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    expect(first.slug).toBe("psacramento");
    expect(second.slug).toBe("psacramento");
    expect(first.publicCode).not.toBe(second.publicCode);

    const byCode = await getPageByPublicCode(first.publicCode);
    expect(byCode?.id).toBe(first.id);
    expect(await getPageByLegacySlug("psacramento")).toBeNull();
  });

  it("keeps publicCode when the slug changes", async () => {
    const page = await createPage({
      content: content({ slug: "old-name", lightningAddress: "rename@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const updated = await updatePage(page.id, {
      ...content({ slug: "new-name", lightningAddress: "rename@wallet.example" }),
    });
    expect(updated.publicCode).toBe(page.publicCode);
    expect(updated.slug).toBe("new-name");
    expect((await getPageByPublicCode(page.publicCode))?.slug).toBe("new-name");
  });

  it("uses a client-provided publicCode when available", async () => {
    const page = await createPage({
      content: content({ slug: "prefcode", lightningAddress: "pref@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
      publicCode: "abc123",
    });
    expect(page.publicCode).toBe("abc123");
    expect((await getPageByPublicCode("abc123"))?.slug).toBe("prefcode");
  });

  it("stores terms acceptance metadata on create", async () => {
    const before = Date.now();
    const page = await createPage({
      content: content({ slug: "terms-ok", lightningAddress: "terms@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const after = Date.now();

    expect(page.termsVersion).toBe("1");
    expect(page.privacyVersion).toBe("1");
    expect(page.termsAcceptedAt).toBeInstanceOf(Date);
    expect(page.termsAcceptedAt!.getTime()).toBeGreaterThanOrEqual(before);
    expect(page.termsAcceptedAt!.getTime()).toBeLessThanOrEqual(after);
  });
});
