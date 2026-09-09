import { describe, expect, it, vi } from "vitest";
import {
  canPayLightningAddressWithWebLn,
  isWebLnUserCancellation,
  payLightningAddressWithWebLn,
  type WebLnProvider,
} from "@/lib/webln";

function provider(overrides: Partial<WebLnProvider> = {}): WebLnProvider {
  return {
    enable: vi.fn(async () => undefined),
    lnurl: vi.fn(async () => ({ status: "OK" })),
    ...overrides,
  };
}

describe("canPayLightningAddressWithWebLn", () => {
  it("requires enable and lnurl", () => {
    expect(canPayLightningAddressWithWebLn(undefined)).toBe(false);
    expect(canPayLightningAddressWithWebLn({ enable: async () => undefined })).toBe(false);
    expect(canPayLightningAddressWithWebLn(provider())).toBe(true);
  });
});

describe("payLightningAddressWithWebLn", () => {
  it("enables the wallet then pays the Lightning Address via lnurl", async () => {
    const webln = provider();
    await payLightningAddressWithWebLn("you@example.com", webln);
    expect(webln.enable).toHaveBeenCalledOnce();
    expect(webln.lnurl).toHaveBeenCalledWith("you@example.com");
  });

  it("does not fetch invoices or LNURL metadata through this origin", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await payLightningAddressWithWebLn("you@example.com", provider());
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("rejects wallets that only support BOLT 11 sendPayment", async () => {
    await expect(
      payLightningAddressWithWebLn("you@example.com", { enable: async () => undefined })
    ).rejects.toThrow(/cannot pay a Lightning Address/i);
  });

  it("surfaces LNURL error status from the wallet", async () => {
    await expect(
      payLightningAddressWithWebLn(
        "you@example.com",
        provider({ lnurl: async () => ({ status: "ERROR", reason: "Invoice expired" }) })
      )
    ).rejects.toThrow("Invoice expired");
  });
});

describe("isWebLnUserCancellation", () => {
  it("recognizes common wallet cancellation messages", () => {
    expect(isWebLnUserCancellation(new Error("User rejected"))).toBe(true);
    expect(isWebLnUserCancellation(new Error("Payment cancelled"))).toBe(true);
    expect(isWebLnUserCancellation(new Error("Invoice expired"))).toBe(false);
  });
});
