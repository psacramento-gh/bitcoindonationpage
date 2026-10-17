import { afterEach, describe, expect, it, vi } from "vitest";
import { canSharePageUrl, sharePageLink } from "@/lib/share-page";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("canSharePageUrl", () => {
  it("returns false when navigator.share is missing", () => {
    vi.stubGlobal("navigator", {});
    expect(canSharePageUrl("https://example.org/abc/page")).toBe(false);
  });

  it("honors navigator.canShare when present", () => {
    const canShare = vi.fn(() => true);
    vi.stubGlobal("navigator", { share: vi.fn(), canShare });
    expect(canSharePageUrl("https://example.org/abc/page")).toBe(true);
    expect(canShare).toHaveBeenCalledWith({ url: "https://example.org/abc/page" });
  });
});

describe("sharePageLink", () => {
  it("uses navigator.share when available", async () => {
    const share = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", {
      share,
      canShare: () => true,
    });

    await expect(
      sharePageLink({ url: "https://example.org/7k3m2q/my-page", title: "Support me" })
    ).resolves.toBe("shared");
    expect(share).toHaveBeenCalledWith({
      title: "Support me",
      url: "https://example.org/7k3m2q/my-page",
    });
  });

  it("copies to the clipboard when Web Share is unavailable", async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    await expect(sharePageLink({ url: "https://example.org/7k3m2q/my-page" })).resolves.toBe(
      "copied"
    );
    expect(writeText).toHaveBeenCalledWith("https://example.org/7k3m2q/my-page");
  });

  it("returns cancelled when the user dismisses the share sheet", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("cancelled", "AbortError");
    });
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", {
      share,
      canShare: () => true,
      clipboard: { writeText },
    });

    await expect(sharePageLink({ url: "https://example.org/7k3m2q/my-page" })).resolves.toBe(
      "cancelled"
    );
    expect(writeText).not.toHaveBeenCalled();
  });
});
