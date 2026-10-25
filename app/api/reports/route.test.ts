import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/bot-protection", () => ({
  assertHumanRequest: vi.fn(async () => undefined),
  BOT_DENIED_MESSAGE: "bot denied",
}));

vi.mock("@/lib/rate-limit", () => ({
  enforceRateLimit: vi.fn(async () => undefined),
  RateLimitError: class RateLimitError extends Error {},
}));

vi.mock("@/lib/http", () => ({
  isAllowedOrigin: vi.fn(() => true),
  requestIp: vi.fn(() => "127.0.0.1"),
}));

vi.mock("@/lib/db/queries", () => ({
  getPageByPublicCode: vi.fn(),
  createPageReport: vi.fn(),
}));

import { createPageReport, getPageByPublicCode } from "@/lib/db/queries";
import { POST } from "@/app/api/reports/route";

const page = {
  id: "page-1",
  publicCode: "abc123",
  slug: "helpcats",
  title: "Help the cats",
  intro: "Food",
  links: [],
  accentColor: "orange" as const,
  lightningAddress: "cats@wallet.example",
  bolt12Offer: null,
  bolt12Bip353Address: null,
  silentPaymentAddress: null,
  bip47Paynym: null,
  bip47PaymentCode: null,
  showPaymentMethodDetails: true,
  hallmarkIdentity: "hallmark",
  createdAt: new Date(),
  updatedAt: new Date(),
  status: "active" as const,
  paymentDetailsConfirmedAt: new Date(),
  confirmationDueAt: new Date(Date.now() + 86400000),
  deleteAfterAt: new Date(Date.now() + 2 * 86400000),
  termsAcceptedAt: new Date(),
  termsVersion: "1",
  privacyVersion: "1",
};

function reportRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/reports", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost",
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/reports", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("rejects missing page code", async () => {
    const response = await POST(
      reportRequest({
        reason: "scam_fraud",
        description: "Looks like a scam.",
      })
    );
    expect(response.status).toBe(400);
    expect(createPageReport).not.toHaveBeenCalled();
  });

  it("rejects unknown page", async () => {
    vi.mocked(getPageByPublicCode).mockResolvedValueOnce(null);
    const response = await POST(
      reportRequest({
        publicCode: "abc123",
        reason: "scam_fraud",
        description: "Looks like a scam.",
      })
    );
    expect(response.status).toBe(404);
  });

  it("stores a valid report and returns a reference id", async () => {
    vi.mocked(getPageByPublicCode).mockResolvedValueOnce(page);
    vi.mocked(createPageReport).mockResolvedValueOnce({
      id: "report-1",
      pageId: page.id,
      pagePublicCode: page.publicCode,
      pageSlug: page.slug,
      pageTitle: page.title,
      reason: "scam_fraud",
      description: "Looks like a scam.",
      reporterEmail: null,
      identityProofUrl: null,
      status: "open",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const response = await POST(
      reportRequest({
        publicCode: "abc123",
        reason: "scam_fraud",
        description: "Looks like a scam.",
      })
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as { referenceId?: string };
    expect(data.referenceId).toBe("report-1");
    expect(createPageReport).toHaveBeenCalledWith({
      pageId: "page-1",
      pagePublicCode: "abc123",
      pageSlug: "helpcats",
      pageTitle: "Help the cats",
      reason: "scam_fraud",
      description: "Looks like a scam.",
      reporterEmail: null,
      identityProofUrl: null,
    });
  });

  it("drops identity proof URLs unless the reason is impersonation", async () => {
    vi.mocked(getPageByPublicCode).mockResolvedValueOnce(page);
    vi.mocked(createPageReport).mockResolvedValueOnce({
      id: "report-2",
      pageId: page.id,
      pagePublicCode: page.publicCode,
      pageSlug: page.slug,
      pageTitle: page.title,
      reason: "scam_fraud",
      description: "Looks like a scam.",
      reporterEmail: null,
      identityProofUrl: null,
      status: "open",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const response = await POST(
      reportRequest({
        publicCode: "abc123",
        reason: "scam_fraud",
        description: "Looks like a scam.",
        identityProofUrl: "https://example.org/me",
      })
    );
    expect(response.status).toBe(200);
    expect(createPageReport).toHaveBeenCalledWith({
      pageId: "page-1",
      pagePublicCode: "abc123",
      pageSlug: "helpcats",
      pageTitle: "Help the cats",
      reason: "scam_fraud",
      description: "Looks like a scam.",
      reporterEmail: null,
      identityProofUrl: null,
    });
  });
});
