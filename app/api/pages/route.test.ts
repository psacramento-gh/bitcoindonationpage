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
  createPage: vi.fn(async () => ({
    publicCode: "abc123",
    slug: "helpcats",
    hallmarkIdentity: "hallmark",
  })),
}));

import { TERMS_VERSION } from "@/lib/constants";
import { generateEditKey } from "@/lib/crypto";
import { createPage } from "@/lib/db/queries";
import { POST } from "@/app/api/pages/route";

const validDraft = {
  title: "Help the cats",
  intro: "Food and shelter",
  links: [],
  slug: "helpcats",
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

function publishRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/pages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost",
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/pages terms acceptance", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("rejects publish without terms acceptance", async () => {
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey: generateEditKey(),
        acknowledged: true,
        paymentDetailsAcknowledged: true,
      })
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error?: string };
    expect(body.error).toMatch(/Terms of service/i);
    expect(createPage).not.toHaveBeenCalled();
  });

  it("rejects publish with a mismatched terms version", async () => {
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey: generateEditKey(),
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: true,
        termsVersion: "not-current",
      })
    );
    expect(response.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it("rejects publish when termsAccepted is a truthy non-boolean", async () => {
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey: generateEditKey(),
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: "false",
        termsVersion: TERMS_VERSION,
      })
    );
    expect(response.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it("publishes when terms acceptance matches the current version", async () => {
    const editKey = generateEditKey();
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey,
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: true,
        termsVersion: TERMS_VERSION,
      })
    );
    expect(response.status).toBe(200);
    expect(createPage).toHaveBeenCalledWith(
      expect.objectContaining({
        editKey,
        termsVersion: TERMS_VERSION,
      })
    );
  });
});
