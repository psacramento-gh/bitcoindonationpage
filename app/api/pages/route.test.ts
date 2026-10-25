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

vi.mock("@/lib/legal/queries", () => ({
  getCurrentLegalVersions: vi.fn(async () => ({
    termsVersion: "1",
    privacyVersion: "1",
  })),
}));

import { generateEditKey } from "@/lib/crypto";
import { createPage } from "@/lib/db/queries";
import { getCurrentLegalVersions } from "@/lib/legal/queries";
import { POST } from "@/app/api/pages/route";

const validDraft = {
  title: "Help the cats",
  intro: "Food and shelter",
  links: [],
  slug: "helpcats",
  accentColor: "orange",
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
        privacyVersion: "1",
      })
    );
    expect(response.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it("rejects publish with a mismatched privacy version", async () => {
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey: generateEditKey(),
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: true,
        termsVersion: "1",
        privacyVersion: "not-current",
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
        termsVersion: "1",
        privacyVersion: "1",
      })
    );
    expect(response.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it("publishes when terms acceptance matches the current versions", async () => {
    const editKey = generateEditKey();
    const response = await POST(
      publishRequest({
        draft: validDraft,
        editKey,
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: true,
        termsVersion: "1",
        privacyVersion: "1",
      })
    );
    expect(response.status).toBe(200);
    expect(getCurrentLegalVersions).toHaveBeenCalled();
    expect(createPage).toHaveBeenCalledWith(
      expect.objectContaining({
        editKey,
        termsVersion: "1",
        privacyVersion: "1",
      })
    );
  });

  it("rejects accent colors outside the fixed palette", async () => {
    const response = await POST(
      publishRequest({
        draft: { ...validDraft, accentColor: "neon" },
        editKey: generateEditKey(),
        acknowledged: true,
        paymentDetailsAcknowledged: true,
        termsAccepted: true,
        termsVersion: "1",
        privacyVersion: "1",
      })
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as {
      error?: string;
      errors?: { accentColor?: string };
    };
    expect(body.errors?.accentColor).toBeTruthy();
    expect(createPage).not.toHaveBeenCalled();
  });
});
