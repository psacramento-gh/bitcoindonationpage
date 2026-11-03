import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateEditKey } from "@/lib/crypto";
import { resetDbCacheForTests } from "@/lib/db";
import {
  createPage,
  createPageReport,
  deletePage,
  getPageReportForAdmin,
  listPageReportsForAdmin,
  listPageReportsForPage,
  listPagesForAdmin,
  updatePageReportStatus,
} from "@/lib/db/queries";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import type { PageContent } from "@/lib/types";

const dataDir = mkdtempSync(join(tmpdir(), "bdp-reports-"));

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

describe("page report queries", () => {
  it("creates, lists, filters, and updates report status", async () => {
    const page = await createPage({
      content: content({ slug: "reportme", lightningAddress: "report@wallet.example" }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });

    const report = await createPageReport({
      pageId: page.id,
      pagePublicCode: page.publicCode,
      pageSlug: page.slug,
      pageTitle: page.title,
      reason: "impersonation",
      description: "This is not my organization.",
      reporterEmail: "me@example.com",
      identityProofUrl: "https://example.org/about",
    });
    expect(report.status).toBe("open");
    expect(report.pagePublicCode).toBe(page.publicCode);
    expect(report.pageTitle).toBe("Help the cats");
    expect(report.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    const listed = await listPageReportsForAdmin();
    expect(listed.some((row) => row.id === report.id)).toBe(true);
    const found = listed.find((row) => row.id === report.id);
    expect(found?.pageTitle).toBe("Help the cats");
    expect(found?.publicCode).toBe(page.publicCode);
    expect(found?.reporterEmail).toBe("me@example.com");
    expect(found?.pageStatus).toBe("active");

    const openOnly = await listPageReportsForAdmin({ status: "open" });
    expect(openOnly.every((row) => row.status === "open")).toBe(true);

    const updated = await updatePageReportStatus(report.id, "dismissed");
    expect(updated.status).toBe("dismissed");

    const detail = await getPageReportForAdmin(report.id);
    expect(detail?.status).toBe("dismissed");
    expect(detail?.identityProofUrl).toBe("https://example.org/about");

    const dismissedOnly = await listPageReportsForAdmin({ status: "dismissed" });
    expect(dismissedOnly.some((row) => row.id === report.id)).toBe(true);

    const forPage = await listPageReportsForPage(page.id);
    expect(forPage.map((row) => row.id)).toEqual([report.id]);
    expect(forPage[0]?.status).toBe("dismissed");

    // Dismissed reports should not surface as attention badges on the pages list.
    const adminRows = await listPagesForAdmin({ q: page.publicCode });
    expect(adminRows.find((row) => row.id === page.id)?.openReportCount).toBe(0);

    await updatePageReportStatus(report.id, "open");
    const withOpen = await listPagesForAdmin({ q: page.publicCode });
    expect(withOpen.find((row) => row.id === page.id)?.openReportCount).toBe(1);
  });

  it("keeps reports after the reported page is deleted", async () => {
    const page = await createPage({
      content: content({
        slug: "eraseme",
        title: "Abusive title that must remain in the report",
        lightningAddress: "erase@wallet.example",
      }),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });

    const report = await createPageReport({
      pageId: page.id,
      pagePublicCode: page.publicCode,
      pageSlug: page.slug,
      pageTitle: page.title,
      reason: "criminal_activity",
      description: "Please review before the creator deletes the page.",
      reporterEmail: null,
      identityProofUrl: null,
    });

    await deletePage(page.id);

    const detail = await getPageReportForAdmin(report.id);
    expect(detail).not.toBeNull();
    expect(detail?.pageId).toBeNull();
    expect(detail?.pageStatus).toBe("deleted");
    expect(detail?.pageTitle).toBe("Abusive title that must remain in the report");
    expect(detail?.publicCode).toBe(page.publicCode);
    expect(detail?.slug).toBe(page.slug);
    expect(detail?.status).toBe("open");
    expect(detail?.description).toBe(
      "Please review before the creator deletes the page."
    );

    const listed = await listPageReportsForAdmin({ status: "open" });
    expect(listed.some((row) => row.id === report.id)).toBe(true);
  });
});
