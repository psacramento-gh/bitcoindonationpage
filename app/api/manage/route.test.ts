import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/rate-limit", () => ({
  enforceRateLimit: vi.fn(async () => undefined),
  RateLimitError: class RateLimitError extends Error {
    message = "Too many requests. Please wait and try again.";
  },
}));

vi.mock("@/lib/http", () => ({
  isAllowedOrigin: vi.fn(() => true),
  requestIp: vi.fn(() => "127.0.0.1"),
}));

vi.mock("@/lib/session", () => ({
  getAuthenticatedPage: vi.fn(),
  destroyCurrentSession: vi.fn(),
}));

vi.mock("@/lib/db/queries", () => ({
  updatePage: vi.fn(),
  deletePage: vi.fn(),
}));

import { updatePage } from "@/lib/db/queries";
import { getAuthenticatedPage } from "@/lib/session";
import type { PublicPage } from "@/lib/types";
import { GET, PATCH } from "@/app/api/manage/route";

const page: PublicPage = {
  id: "page-1",
  publicCode: "abc123",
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
  hallmarkIdentity: "hm",
  createdAt: new Date("2020-01-01T00:00:00.000Z"),
  updatedAt: new Date("2020-01-02T00:00:00.000Z"),
  status: "active",
  paymentDetailsConfirmedAt: null,
  confirmationDueAt: null,
  deleteAfterAt: null,
  termsAcceptedAt: null,
  termsVersion: null,
  privacyVersion: null,
};

const validDraft = {
  title: "Help the cats",
  intro: "Food and shelter",
  links: [],
  slug: "helpcats",
  accentColor: "blue",
  showPaymentMethodDetails: true,
  lightningEnabled: true,
  lightningAddress: "cats@wallet.example",
  bolt12Enabled: false,
  bolt12Bip353Address: "",
  bolt12Offer: "",
  silentEnabled: false,
  silentPaymentAddress: "",
  bip47Enabled: false,
  bip47Paynym: "",
  bip47ResolvedPaynym: "",
  bip47PaymentCode: "",
};

describe("GET /api/manage", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns the published draft for reconciliation", async () => {
    vi.mocked(getAuthenticatedPage).mockResolvedValue(page);
    const response = await GET(
      new Request("http://localhost/api/manage", {
        headers: { origin: "http://localhost" },
      })
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      publicCode?: string;
      draft?: { title?: string };
    };
    expect(body.publicCode).toBe("abc123");
    expect(body.draft?.title).toBe("Help the cats");
  });
});

describe("PATCH /api/manage", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("saves valid drafts", async () => {
    vi.mocked(getAuthenticatedPage).mockResolvedValue(page);
    vi.mocked(updatePage).mockResolvedValue({
      ...page,
      title: "Updated",
    });
    const response = await PATCH(
      new Request("http://localhost/api/manage", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost",
        },
        body: JSON.stringify({ draft: { ...validDraft, title: "Updated" } }),
      })
    );
    expect(response.status).toBe(200);
    expect(updatePage).toHaveBeenCalledOnce();
  });

  it("rejects invalid drafts", async () => {
    vi.mocked(getAuthenticatedPage).mockResolvedValue(page);
    const response = await PATCH(
      new Request("http://localhost/api/manage", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost",
        },
        body: JSON.stringify({ draft: { ...validDraft, title: "" } }),
      })
    );
    expect(response.status).toBe(400);
    expect(updatePage).not.toHaveBeenCalled();
  });
});