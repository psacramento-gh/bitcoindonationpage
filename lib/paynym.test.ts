import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PAYNYM_API_BASE,
  parsePaynym,
  paynymAvatarUrl,
  paynymDirectoryAvatar,
  paynymDirectoryBaseUrl,
  paynymProfileUrl,
  resolvePaynym,
  selectCanonicalPaynymPaymentCode,
} from "@/lib/paynym";
import { validateBip47PaymentCode } from "@/lib/validation";

const BIP47_EXAMPLE =
  "PM8TJTLJbPRGxSbc8EJi42Wrr6QbNSaSSVJ5Y3E4pbCYiTHUskHg13935Ubb7q8tx9GVbh2UuRnBc3WSyJHhUrw8KhprKnn9eDznYGieTzFcwQRya4GA";

function isValid(code: string) {
  return validateBip47PaymentCode(code).ok;
}

describe("paynymAvatarUrl", () => {
  it("builds the Sparrow-compatible directory avatar URL", () => {
    expect(paynymDirectoryBaseUrl()).toBe(DEFAULT_PAYNYM_API_BASE);
    expect(paynymAvatarUrl(BIP47_EXAMPLE)).toBe(
      `${DEFAULT_PAYNYM_API_BASE}/${encodeURIComponent(BIP47_EXAMPLE)}/avatar`
    );
    expect(paynymAvatarUrl(`  ${BIP47_EXAMPLE}  `, "https://paynym.rs/")).toBe(
      `https://paynym.rs/${encodeURIComponent(BIP47_EXAMPLE)}/avatar`
    );
  });

  it("returns null for blank payment codes", () => {
    expect(paynymAvatarUrl("")).toBeNull();
    expect(paynymAvatarUrl("   ")).toBeNull();
  });

  it("uses NEXT_PUBLIC_PAYNYM_API_BASE_URL for browser-visible avatar URLs", () => {
    const previous = process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL;
    process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL = "https://mirror.example";
    try {
      expect(paynymDirectoryBaseUrl()).toBe("https://mirror.example");
      expect(paynymAvatarUrl(BIP47_EXAMPLE)).toBe(
        `https://mirror.example/${encodeURIComponent(BIP47_EXAMPLE)}/avatar`
      );
    } finally {
      if (previous === undefined) {
        delete process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL;
      } else {
        process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL = previous;
      }
    }
  });
});

describe("paynymProfileUrl", () => {
  it("builds a directory profile URL with a literal plus for PayNyms", () => {
    expect(paynymProfileUrl("+uptightcomfort81")).toBe(
      `${DEFAULT_PAYNYM_API_BASE}/+uptightcomfort81`
    );
    expect(paynymProfileUrl("  +example123  ", "https://paynym.rs/")).toBe(
      "https://paynym.rs/+example123"
    );
  });

  it("returns null for blank identifiers", () => {
    expect(paynymProfileUrl("")).toBeNull();
    expect(paynymProfileUrl("   ")).toBeNull();
  });
});

describe("paynymDirectoryAvatar", () => {
  it("returns avatar + profile link when a PayNym is present", () => {
    expect(
      paynymDirectoryAvatar({
        paynym: "+example123",
        paymentCode: BIP47_EXAMPLE,
      })
    ).toEqual({
      src: `${DEFAULT_PAYNYM_API_BASE}/${encodeURIComponent(BIP47_EXAMPLE)}/avatar`,
      href: `${DEFAULT_PAYNYM_API_BASE}/+example123`,
      alt: "PayNym avatar for +example123",
    });
  });

  it("returns null for payment-code-only cards (no registered PayNym)", () => {
    expect(
      paynymDirectoryAvatar({
        paynym: null,
        paymentCode: BIP47_EXAMPLE,
      })
    ).toBeNull();
    expect(
      paynymDirectoryAvatar({
        paynym: "",
        paymentCode: BIP47_EXAMPLE,
      })
    ).toBeNull();
    expect(
      paynymDirectoryAvatar({
        paynym: BIP47_EXAMPLE,
        paymentCode: BIP47_EXAMPLE,
      })
    ).toBeNull();
  });

  it("returns null when payment code is blank", () => {
    expect(
      paynymDirectoryAvatar({
        paynym: "+example123",
        paymentCode: "   ",
      })
    ).toBeNull();
  });
});

describe("parsePaynym", () => {
  it("accepts lightweight PayNym shapes", () => {
    expect(parsePaynym("+example123")).toEqual({
      ok: true,
      paynym: "+example123",
    });
    expect(parsePaynym("  +bustlingmarket36  ")).toEqual({
      ok: true,
      paynym: "+bustlingmarket36",
    });
  });

  it("rejects missing plus, whitespace, and empty values", () => {
    expect(parsePaynym("example123").ok).toBe(false);
    expect(parsePaynym("+bad name").ok).toBe(false);
    expect(parsePaynym("").ok).toBe(false);
    expect(parsePaynym("+").ok).toBe(false);
  });
});

describe("selectCanonicalPaynymPaymentCode", () => {
  it("prefers a non-segwit valid code", () => {
    const order: string[] = [];
    const selected = selectCanonicalPaynymPaymentCode(
      {
        codes: [
          { code: BIP47_EXAMPLE, segwit: true },
          { code: BIP47_EXAMPLE, segwit: false },
        ],
      },
      (code) => {
        order.push(code);
        return isValid(code);
      }
    );
    expect(selected).toBe(BIP47_EXAMPLE);
    expect(order.length).toBe(2);
  });

  it("falls back to the first valid code when all are segwit", () => {
    const selected = selectCanonicalPaynymPaymentCode(
      {
        codes: [{ code: BIP47_EXAMPLE, segwit: true }],
      },
      isValid
    );
    expect(selected).toBe(BIP47_EXAMPLE);
  });

  it("skips invalid candidates", () => {
    const selected = selectCanonicalPaynymPaymentCode(
      {
        codes: [
          { code: "not-a-code", segwit: false },
          { code: BIP47_EXAMPLE, segwit: true },
        ],
      },
      isValid
    );
    expect(selected).toBe(BIP47_EXAMPLE);
  });

  it("returns null when no valid codes exist", () => {
    expect(
      selectCanonicalPaynymPaymentCode(
        { codes: [{ code: "nope", segwit: false }] },
        isValid
      )
    ).toBeNull();
    expect(selectCanonicalPaynymPaymentCode({}, isValid)).toBeNull();
  });
});

describe("resolvePaynym", () => {
  it("resolves a directory response to a payment code", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          codes: [{ code: BIP47_EXAMPLE, segwit: false }],
        }),
        { status: 200 }
      )
    );
    const result = await resolvePaynym("+example123", {
      fetchImpl,
      isValidPaymentCode: isValid,
    });
    expect(result).toEqual({
      ok: true,
      paynym: "+example123",
      paymentCode: BIP47_EXAMPLE,
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("maps missing nyms to not_found", async () => {
    const result = await resolvePaynym("+missingnym", {
      fetchImpl: async () => new Response("{}", { status: 404 }),
      isValidPaymentCode: isValid,
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("not_found");
    expect(result.error).toContain("couldn't find");
  });

  it("maps network failures to unavailable", async () => {
    const result = await resolvePaynym("+example123", {
      fetchImpl: async () => {
        throw new Error("network down");
      },
      isValidPaymentCode: isValid,
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("unavailable");
    expect(result.error).toContain("temporarily unavailable");
  });
});
