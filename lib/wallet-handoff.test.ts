import { describe, expect, it, vi } from "vitest";
import {
  handoffLightningPayment,
  launchLightningUri,
  openLightningWalletUri,
  planLightningWalletHandoff,
  walletStatusMessage,
  type LightningUriOpener,
} from "@/lib/wallet-handoff";
import type { WebLnProvider } from "@/lib/webln";

function provider(overrides: Partial<WebLnProvider> = {}): WebLnProvider {
  return {
    enable: vi.fn(async () => undefined),
    lnurl: vi.fn(async () => ({ status: "OK" })),
    ...overrides,
  };
}

function fakeOpener() {
  const listeners = new Map<string, Set<() => void>>();
  let visibility: "visible" | "hidden" = "visible";
  const assigned: string[] = [];
  let timer: (() => void) | undefined;
  const opener: LightningUriOpener = {
    assign: (uri) => {
      assigned.push(uri);
    },
    setTimeout: (handler) => {
      timer = handler;
      return 1;
    },
    clearTimeout: () => {
      timer = undefined;
    },
    addEventListener: (type, listener) => {
      const set = listeners.get(type) ?? new Set();
      set.add(listener);
      listeners.set(type, set);
    },
    removeEventListener: (type, listener) => {
      listeners.get(type)?.delete(listener);
    },
    visibilityState: () => visibility,
  };
  return {
    opener,
    assigned,
    fire(type: "visibilitychange" | "pagehide") {
      listeners.get(type)?.forEach((listener) => listener());
    },
    hide() {
      visibility = "hidden";
      this.fire("visibilitychange");
    },
    timeout() {
      timer?.();
    },
  };
}

describe("planLightningWalletHandoff", () => {
  it("prefers WebLN when lnurl is available", () => {
    expect(planLightningWalletHandoff("you@example.com", provider())).toEqual({ kind: "webln" });
  });

  it("derives a lightning URI when WebLN cannot pay a Lightning Address", () => {
    const plan = planLightningWalletHandoff("you@example.com", {
      enable: async () => undefined,
    });
    expect(plan.kind).toBe("lnurl");
    if (plan.kind === "lnurl") {
      expect(plan.uri.startsWith("lightning:LNURL1")).toBe(true);
    }
  });

  it("does not plan a handoff for an invalid address", () => {
    expect(planLightningWalletHandoff("not-an-address", provider())).toEqual({ kind: "invalid" });
    expect(planLightningWalletHandoff("not-an-address", undefined)).toEqual({ kind: "invalid" });
  });
});

describe("handoffLightningPayment", () => {
  it("does not fetch invoices or LNURL metadata on either path", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const openUri = vi.fn(async () => "opened" as const);
    await handoffLightningPayment("you@example.com", provider(), openUri);
    await handoffLightningPayment("you@example.com", undefined, openUri);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openUri).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it("does not open a URI when WebLN fails or the donor cancels", async () => {
    const openUri = vi.fn(async () => "opened" as const);
    await expect(
      handoffLightningPayment(
        "you@example.com",
        provider({ lnurl: async () => ({ status: "ERROR", reason: "Invoice expired" }) }),
        openUri
      )
    ).resolves.toEqual({ status: "wallet-error" });
    await expect(
      handoffLightningPayment(
        "you@example.com",
        provider({
          lnurl: async () => {
            throw new Error("User rejected");
          },
        }),
        openUri
      )
    ).resolves.toEqual({ status: "cancelled" });
    expect(openUri).not.toHaveBeenCalled();
  });

  it("reports a still-visible lightning prompt as unconfirmed", async () => {
    const openUri = vi.fn(async () => "unhandled" as const);
    await expect(handoffLightningPayment("you@example.com", undefined, openUri)).resolves.toEqual({
      status: "unconfirmed",
    });
    expect(walletStatusMessage("unconfirmed")).toBe("Didn't open? Copy the address instead.");
    expect(walletStatusMessage("wallet-error")).toBe("Didn't open? Copy the address instead.");
    expect(walletStatusMessage("unavailable")).not.toMatch(/Could not open/);
  });

  it("does not call WebLN or open a URI for an invalid address", async () => {
    const webln = provider();
    const openUri = vi.fn(async () => "opened" as const);
    await expect(handoffLightningPayment("not-an-address", webln, openUri)).resolves.toEqual({
      status: "unavailable",
    });
    expect(webln.enable).not.toHaveBeenCalled();
    expect(webln.lnurl).not.toHaveBeenCalled();
    expect(openUri).not.toHaveBeenCalled();
  });
});

describe("launchLightningUri", () => {
  it("assigns on the top-level page and clicks an anchor inside an iframe", () => {
    const top = { assign: vi.fn(), clickAnchor: vi.fn() };
    launchLightningUri("lightning:LNURL1EXAMPLE", { inFrame: false, ...top });
    expect(top.assign).toHaveBeenCalledWith("lightning:LNURL1EXAMPLE");
    expect(top.clickAnchor).not.toHaveBeenCalled();

    const framed = { assign: vi.fn(), clickAnchor: vi.fn() };
    launchLightningUri("lightning:LNURL1EXAMPLE", { inFrame: true, ...framed });
    expect(framed.assign).not.toHaveBeenCalled();
    expect(framed.clickAnchor).toHaveBeenCalledWith("lightning:LNURL1EXAMPLE");
  });
});

describe("openLightningWalletUri", () => {
  it("assigns the URI and resolves when the page is still hidden", async () => {
    const fake = fakeOpener();
    const pending = openLightningWalletUri("lightning:LNURL1EXAMPLE", fake.opener, 1500);
    expect(fake.assigned).toEqual(["lightning:LNURL1EXAMPLE"]);
    fake.hide();
    fake.timeout();
    await expect(pending).resolves.toBe("opened");
  });

  it("resolves as unhandled when the page stays visible", async () => {
    const fake = fakeOpener();
    const pending = openLightningWalletUri("lightning:LNURL1EXAMPLE", fake.opener, 1500);
    fake.fire("visibilitychange");
    fake.timeout();
    await expect(pending).resolves.toBe("unhandled");
  });

  it("treats pagehide as an opened wallet", async () => {
    const hidden = fakeOpener();
    const hidePending = openLightningWalletUri("lightning:LNURL1EXAMPLE", hidden.opener, 1500);
    hidden.fire("pagehide");
    await expect(hidePending).resolves.toBe("opened");
  });

  it("treats a visible protocol prompt as unhandled even while it is open", async () => {
    const fake = fakeOpener();
    const pending = openLightningWalletUri("lightning:LNURL1EXAMPLE", fake.opener, 1500);
    fake.timeout();
    await expect(pending).resolves.toBe("unhandled");
  });

  it("listens for pagehide on window so a cached page can count as opened", async () => {
    const windowListeners = new Map<string, Set<() => void>>();
    const documentListeners = new Map<string, Set<() => void>>();
    const track = (map: Map<string, Set<() => void>>) => ({
      addEventListener(type: string, listener: () => void) {
        const set = map.get(type) ?? new Set();
        set.add(listener);
        map.set(type, set);
      },
      removeEventListener(type: string, listener: () => void) {
        map.get(type)?.delete(listener);
      },
    });
    vi.stubGlobal("window", {
      ...track(windowListeners),
      location: { assign: vi.fn() },
      setTimeout: () => 1,
      clearTimeout: () => undefined,
    });
    vi.stubGlobal("document", {
      ...track(documentListeners),
      visibilityState: "visible",
    });

    const pending = openLightningWalletUri("lightning:LNURL1EXAMPLE");
    expect(windowListeners.get("pagehide")?.size).toBe(1);
    expect(documentListeners.get("pagehide")?.size ?? 0).toBe(0);

    windowListeners.get("pagehide")?.forEach((listener) => listener());
    await expect(pending).resolves.toBe("opened");
    expect(windowListeners.get("pagehide")?.size ?? 0).toBe(0);
    vi.unstubAllGlobals();
  });
});
