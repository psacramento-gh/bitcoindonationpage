import { describe, expect, it, vi } from "vitest";
import type { PageDraft } from "@/lib/types";
import {
  reconcileUncertainSave,
  saveManageDraft,
  type ManageSaveDeps,
} from "@/lib/manage/save-client";

const baseDraft: PageDraft = {
  title: "Help the cats",
  intro: "Food and shelter",
  links: [],
  slug: "helpcats",
  accentColor: "blue",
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
  showPaymentMethodDetails: true,
};

function mockDeps(
  handlers: {
    patch?: () => Promise<Response>;
    get?: () => Promise<Response>;
  },
  options?: { saveTimeoutMs?: number; reconcileTimeoutMs?: number }
): ManageSaveDeps {
  return {
    fetch: async (_input: RequestInfo | URL, init?: RequestInit) => {
      const method = (init?.method ?? "GET").toUpperCase();
      if (method === "PATCH") {
        return handlers.patch?.() ?? new Response(null, { status: 500 });
      }
      if (method === "GET") {
        return handlers.get?.() ?? new Response(null, { status: 404 });
      }
      return new Response(null, { status: 405 });
    },
    saveTimeoutMs: options?.saveTimeoutMs ?? 60_000,
    reconcileTimeoutMs: options?.reconcileTimeoutMs ?? 60_000,
  };
}

describe("saveManageDraft", () => {
  it("returns success on a normal PATCH response", async () => {
    const submitted = { ...baseDraft, title: "New title" };
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () =>
          Response.json({ slug: "helpcats", publicCode: "abc123" }),
      }),
    });
    expect(outcome).toEqual({
      kind: "success",
      slug: "helpcats",
      publicCode: "abc123",
    });
  });

  it("returns validation_error without reconcile", async () => {
    let getCalls = 0;
    const outcome = await saveManageDraft({
      submitted: { ...baseDraft, title: "" },
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () =>
          Response.json(
            { error: "Title is required.", errors: { title: "Title is required." } },
            { status: 400 }
          ),
        get: async () => {
          getCalls += 1;
          return Response.json({ draft: baseDraft });
        },
      }),
    });
    expect(outcome.kind).toBe("validation_error");
    expect(getCalls).toBe(0);
    if (outcome.kind === "validation_error") {
      expect(outcome.message).toMatch(/title/i);
    }
  });

  it("reconciles to success when persisted content matches after trim normalization", async () => {
    const submitted = { ...baseDraft, title: "  Saved on server  " };
    const serverDraft = { ...baseDraft, title: "Saved on server" };
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () => {
          throw new TypeError("Failed to fetch");
        },
        get: async () =>
          Response.json({
            slug: "helpcats",
            publicCode: "abc123",
            draft: serverDraft,
          }),
      }),
    });
    expect(outcome.kind).toBe("success");
  });

  it("reconciles to success when PATCH connection is lost after commit", async () => {
    const submitted = { ...baseDraft, title: "Saved on server" };
    let patchCalls = 0;
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () => {
          patchCalls += 1;
          throw new TypeError("Failed to fetch");
        },
        get: async () =>
          Response.json({
            slug: "helpcats",
            publicCode: "abc123",
            updatedAt: new Date().toISOString(),
            draft: submitted,
          }),
      }),
    });
    expect(patchCalls).toBe(1);
    expect(outcome).toEqual({
      kind: "success",
      slug: "helpcats",
      publicCode: "abc123",
    });
  });

  it("returns server_error when reconcile shows no write happened", async () => {
    const submitted = { ...baseDraft, title: "Never saved" };
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () => {
          throw new TypeError("Failed to fetch");
        },
        get: async () =>
          Response.json({
            slug: "helpcats",
            publicCode: "abc123",
            draft: baseDraft,
          }),
      }),
    });
    expect(outcome.kind).toBe("server_error");
  });

  it("returns unconfirmed when PATCH and reconcile both fail", async () => {
    const outcome = await saveManageDraft({
      submitted: { ...baseDraft, title: "Maybe" },
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () => {
          throw new TypeError("Failed to fetch");
        },
        get: async () => {
          throw new TypeError("Failed to fetch");
        },
      }),
    });
    expect(outcome.kind).toBe("unconfirmed");
  });

  it("times out PATCH then reconciles to success", async () => {
    const submitted = { ...baseDraft, title: "Slow but saved" };
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps(
        {
          patch: async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
            return Response.json({ slug: "helpcats", publicCode: "abc123" });
          },
          get: async () =>
            Response.json({
              slug: "helpcats",
              publicCode: "abc123",
              draft: submitted,
            }),
        },
        { saveTimeoutMs: 1, reconcileTimeoutMs: 60_000 }
      ),
    });
    expect(outcome.kind).toBe("success");
  });

  it("reports concurrent_edit when server has a different published draft", async () => {
    const submitted = { ...baseDraft, title: "Tab A" };
    const other = { ...baseDraft, title: "Tab B" };
    const outcome = await saveManageDraft({
      submitted,
      savedDraft: baseDraft,
      deps: mockDeps({
        patch: async () => {
          throw new TypeError("Failed to fetch");
        },
        get: async () =>
          Response.json({
            slug: "helpcats",
            publicCode: "abc123",
            draft: other,
          }),
      }),
    });
    expect(outcome.kind).toBe("concurrent_edit");
  });
});

describe("reconcileUncertainSave", () => {
  it("does not auto-retry PATCH", async () => {
    const fetch = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) =>
        Response.json({ slug: "helpcats", publicCode: "x", draft: baseDraft })
    );
    await reconcileUncertainSave({
      submitted: { ...baseDraft, title: "x" },
      savedDraft: baseDraft,
      deps: { fetch },
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    const init = fetch.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("GET");
  });
});