import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetDbCacheForTests } from "@/lib/db";
import {
  getCurrentLegalDocument,
  getCurrentLegalVersions,
  getLegalDocument,
  listLegalDocuments,
  publishLegalDocument,
} from "@/lib/legal/queries";

describe("legal document queries", () => {
  beforeEach(() => {
    resetDbCacheForTests();
    process.env.PGLITE_DATA_DIR = `.data/pglite-legal-test-${Date.now()}-${Math.random()}`;
  });

  afterEach(() => {
    resetDbCacheForTests();
  });

  it("seeds v1 terms and privacy on first connect", async () => {
    const versions = await getCurrentLegalVersions();
    expect(versions).toEqual({ termsVersion: "1", privacyVersion: "1" });

    const terms = await getCurrentLegalDocument("terms");
    const privacy = await getCurrentLegalDocument("privacy");
    expect(terms?.version).toBe("1");
    expect(privacy?.version).toBe("1");
    expect(terms?.bodyMarkdown).toContain("Terms of service");
    expect(terms?.bodyMarkdown).toContain("[Privacy Policy](/privacy/1)");
    expect(privacy?.bodyMarkdown).toContain("Privacy");
  });

  it("publishes the next immutable version and keeps history", async () => {
    await getCurrentLegalVersions();
    const published = await publishLegalDocument(
      "terms",
      "# Terms of service\n\nVersion two body."
    );
    expect(published.version).toBe("2");

    const current = await getCurrentLegalDocument("terms");
    expect(current?.version).toBe("2");
    expect(current?.bodyMarkdown).toContain("Version two body");

    const v1 = await getLegalDocument("terms", "1");
    expect(v1?.version).toBe("1");
    expect(v1?.bodyMarkdown).toContain("Terms of service");

    const listed = await listLegalDocuments("terms");
    expect(listed.map((doc) => doc.version)).toEqual(["2", "1"]);
  });

  it("versions terms and privacy independently", async () => {
    await getCurrentLegalVersions();
    await publishLegalDocument("privacy", "# Privacy\n\nPrivacy v2.");

    const versions = await getCurrentLegalVersions();
    expect(versions).toEqual({ termsVersion: "1", privacyVersion: "2" });
  });

  it("rejects empty publish bodies", async () => {
    await getCurrentLegalVersions();
    await expect(publishLegalDocument("terms", "   ")).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
});
