import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { generateEditKey } from "@/lib/crypto";
import { getDb, resetDbCacheForTests } from "@/lib/db";
import { createPage, updatePage } from "@/lib/db/queries";
import { prepareTestDatabase } from "@/lib/db/test-setup";
import type { PageContent } from "@/lib/types";

const dataDir = mkdtempSync(join(tmpdir(), "bdp-update-page-"));

function content(overrides: Partial<PageContent> = {}): PageContent {
  return {
    slug: "update-perf",
    title: "Perf page",
    intro: "Testing update round trips",
    links: [],
    accentColor: "blue",
    lightningAddress: "perf@wallet.example",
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

describe("updatePage query budget", () => {
  it("uses returning() and avoids extra page reload queries", async () => {
    const page = await createPage({
      content: content(),
      editKey: generateEditKey(),
      termsVersion: "1",
      privacyVersion: "1",
    });
    const db = await getDb();
    const execute = vi.spyOn(db as unknown as { execute: () => unknown }, "execute");
    const select = vi.spyOn(db, "select");

    await updatePage(page.id, content({ title: "Updated title" }));

    const selectCalls = select.mock.calls.length;
    const executeCalls = execute.mock.calls.length;
    execute.mockRestore();
    select.mockRestore();

    // One select for link-verification sync (no stale rows in this fixture).
    expect(selectCalls).toBeLessThanOrEqual(1);
    expect(executeCalls).toBe(0);
  });
});