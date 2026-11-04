import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetDbCacheForTests, getDb } from "@/lib/db";
import { ensureLegalDocumentsSeeded } from "@/lib/db/seed-legal";
import { legalDocuments } from "@/lib/db/schema";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import { seedBodyMarkdownV1 } from "@/lib/legal/seed/bodies";
import { getCurrentLegalVersions, getLegalDocument } from "@/lib/legal/queries";

const dataDir = mkdtempSync(join(tmpdir(), "bdp-legal-seed-"));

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

describe("ensureLegalDocumentsSeeded reporting rollout", () => {
  it("publishes v2 when an existing deployment still only has pre-reporting v1", async () => {
    const db = await getDb();
    // Simulate a pre-feature deploy that already has historical v1 only.
    await db.delete(legalDocuments);
    await db.insert(legalDocuments).values([
      {
        id: crypto.randomUUID(),
        kind: "terms",
        version: "1",
        bodyMarkdown: seedBodyMarkdownV1("terms"),
        publishedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        kind: "privacy",
        version: "1",
        bodyMarkdown: seedBodyMarkdownV1("privacy"),
        publishedAt: new Date(),
      },
    ]);

    await ensureLegalDocumentsSeeded(db);

    const versions = await getCurrentLegalVersions();
    expect(versions).toEqual({ termsVersion: "2", privacyVersion: "2" });

    const termsV2 = await getLegalDocument("terms", "2");
    expect(termsV2?.bodyMarkdown).toContain("Report this page");
    const privacyV2 = await getLegalDocument("privacy", "2");
    expect(privacyV2?.bodyMarkdown).toContain("Report this page");
  });
});
