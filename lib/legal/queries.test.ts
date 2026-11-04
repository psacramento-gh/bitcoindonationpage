import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetDbCacheForTests } from "@/lib/db";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import {
  getCurrentLegalDocument,
  getCurrentLegalVersions,
  getLegalDocument,
  listLegalDocuments,
  publishLegalDocument,
} from "@/lib/legal/queries";

describe("legal document queries", () => {
  beforeEach(async () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_URL_UNPOOLED;
    process.env.PGLITE_DATA_DIR = `.data/pglite-legal-test-${Date.now()}-${Math.random()}`;
    await prepareTestDatabase();
  });

  afterEach(() => {
    resetDbCacheForTests();
  });

  it("seeds immutable v1 history and current reporting v2 via migrate", async () => {
    const versions = await getCurrentLegalVersions();
    expect(versions).toEqual({ termsVersion: "2", privacyVersion: "2" });

    const terms = await getCurrentLegalDocument("terms");
    const privacy = await getCurrentLegalDocument("privacy");
    expect(terms?.version).toBe("2");
    expect(privacy?.version).toBe("2");
    expect(terms?.bodyMarkdown).toContain("Terms of service");
    expect(terms?.bodyMarkdown).toContain("Report this page");
    expect(privacy?.bodyMarkdown).toContain("Privacy");
    expect(privacy?.bodyMarkdown).toContain("Report this page");

    const termsV1 = await getLegalDocument("terms", "1");
    expect(termsV1?.bodyMarkdown).toContain("[Privacy Policy](/privacy/1)");
    expect(termsV1?.bodyMarkdown).not.toContain("Report this page");
  });

  it("publishes the next immutable version and keeps history", async () => {
    await getCurrentLegalVersions();
    const published = await publishLegalDocument(
      "terms",
      "# Terms of service\n\nVersion three body."
    );
    expect(published.version).toBe("3");

    const current = await getCurrentLegalDocument("terms");
    expect(current?.version).toBe("3");
    expect(current?.bodyMarkdown).toContain("Version three body");

    const v1 = await getLegalDocument("terms", "1");
    expect(v1?.version).toBe("1");
    expect(v1?.bodyMarkdown).toContain("Terms of service");

    const listed = await listLegalDocuments("terms");
    expect(listed.map((doc) => doc.version)).toEqual(["3", "2", "1"]);
  });

  it("versions terms and privacy independently", async () => {
    await getCurrentLegalVersions();
    await publishLegalDocument("privacy", "# Privacy\n\nPrivacy v3.");

    const versions = await getCurrentLegalVersions();
    expect(versions).toEqual({ termsVersion: "2", privacyVersion: "3" });
  });

  it("rejects empty publish bodies", async () => {
    await getCurrentLegalVersions();
    await expect(publishLegalDocument("terms", "   ")).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
});
