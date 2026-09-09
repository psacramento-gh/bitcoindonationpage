import { describe, expect, it, vi, afterEach } from "vitest";
import { bech32 } from "@scure/base";
import { checkSlugAvailability } from "@/lib/slug-availability";
import { parseSavedDraft, serializeDraft } from "@/lib/draft-storage";
import { emptyDraft } from "@/lib/types";
import { paymentUri } from "@/lib/payment-uri";

describe("URL availability", () => {
  afterEach(() => vi.useRealTimers());
  it("requires an explicit successful availability response", async () => {
    for (const [status, body] of [[500, { error: "Database down" }], [429, { error: "Rate limited" }], [200, {}], [200, { available: "true" }], [200, { available: false }]] as const) {
      const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
      expect(await checkSlugAvailability("test-page", fetcher)).toBeTruthy();
    }
    expect(await checkSlugAvailability("test-page", vi.fn().mockResolvedValue(new Response('{"available":true}')))).toBeNull();
  });
  it("returns recoverable errors for network and JSON failures", async () => {
    expect(await checkSlugAvailability("test-page", vi.fn().mockRejectedValue(new TypeError("offline")))).toContain("try again");
    expect(await checkSlugAvailability("test-page", vi.fn().mockResolvedValue(new Response("not json")))).toContain("try again");
  });
  it("aborts a stalled request instead of leaving Continue disabled", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn((_url, init) => new Promise<Response>((_resolve, reject) => init.signal.addEventListener("abort", () => reject(new Error("aborted")))));
    const pending = checkSlugAvailability("test-page", fetcher);
    await vi.advanceTimersByTimeAsync(8000);
    expect(await pending).toContain("try again");
  });
});

describe("draft recovery", () => {
  it("round trips page fields and excludes credentials and unknown fields", () => {
    const draft = { ...emptyDraft(), title: "My page", intro: "Line one\nLine two", bolt12Enabled: true, bolt12Offer: "draft offer" };
    const withCredentials = { ...draft, editKey: "secret", session: "secret" };
    const raw = serializeDraft(withCredentials);
    expect(raw).not.toContain("secret");
    expect(parseSavedDraft(raw)).toEqual(draft);
    expect(parseSavedDraft(JSON.stringify({ version: 1, draft: { ...draft, editKey: "secret" } }))).toEqual(draft);
  });
  it("ignores corrupted or incompatible saved drafts", () => {
    for (const raw of [null, "{", "null", JSON.stringify({ version: 2, draft: emptyDraft() }), JSON.stringify({ version: 1, draft: { ...emptyDraft(), bolt12Enabled: "yes" } })]) {
      expect(parseSavedDraft(raw)).toBeNull();
    }
  });
});

describe("wallet handoff", () => {
  it("encodes the exact Lightning provider endpoint without a preset amount", () => {
    const uri = paymentUri("lightning", "Alice+tips@Example.com")!;
    expect(uri).toMatch(/^lightning:lnurl1/);
    const decoded = bech32.decode(uri.slice("lightning:".length) as `${string}1${string}`, 2000);
    expect(new TextDecoder().decode(bech32.fromWords(decoded.words))).toBe("https://example.com/.well-known/lnurlp/Alice%2Btips");
  });
  it("normalizes BOLT12 offer continuations and rejects unknown methods", () => {
    expect(paymentUri("bolt12", "LNO1PQ+\n RS")).toBe("lightning:lno1pqrs");
    expect(paymentUri("lightning", "not-an-address")).toBeNull();
    expect(paymentUri("lightning", "alice@example.com/path")).toBeNull();
    expect(paymentUri("silent", "sp1...")).toBeNull();
    expect(paymentUri("bip47", "PM8T...")).toBeNull();
  });
});
