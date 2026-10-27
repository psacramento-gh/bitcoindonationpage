import { describe, expect, it } from "vitest";
import { EXPORT_PLATFORMS, resolvePlatform } from "@/lib/embed/platforms";

describe("export platforms", () => {
  it("lists QR codes & payment details last", () => {
    expect(EXPORT_PLATFORMS.at(-1)?.id).toBe("other");
    expect(EXPORT_PLATFORMS.at(-1)?.label).toBe("QR codes & payment details");
    expect(EXPORT_PLATFORMS.at(-1)?.resultKind).toBe("qr-payment-details");
  });

  it("recommends different formats for WordPress plans", () => {
    expect(resolvePlatform("wordpress", "self-hosted")?.format).toBe("web-component");
    expect(resolvePlatform("wordpress", "wpcom-custom")?.format).toBe("web-component");
    expect(resolvePlatform("wordpress", "wpcom-free")?.format).toBe("link");
    expect(resolvePlatform("wordpress", "wpcom-free")?.planNote).toMatch(/Free/);
  });

  it("separates Ghost website embeds from newsletter links", () => {
    const website = resolvePlatform("ghost", "website");
    const newsletter = resolvePlatform("ghost", "newsletter");
    expect(website?.format).toBe("iframe");
    expect(website?.instruction).toMatch(/HTML card/i);
    expect(newsletter?.format).toBe("link");
    expect(newsletter?.emailDelivery).toBe(true);
    expect(newsletter?.instruction).toMatch(/email/i);
  });

  it("gives Notion the embed URL and GitHub a Markdown badge", () => {
    const notion = resolvePlatform("notion");
    expect(notion?.format).toBe("iframe");
    expect(notion?.outputKind).toBe("embed-url");
    expect(notion?.instruction).toMatch(/Embed block/);
    expect(resolvePlatform("github")?.linkPresentation).toBe("markdown");
  });

  it("does not recommend executable embeds for restricted platforms", () => {
    for (const id of ["substack"]) {
      expect(resolvePlatform(id)?.format).toBe("link");
    }
    expect(resolvePlatform("carrd")?.planNote).toMatch(/paid plan/i);
  });

  it("requires a variant before WordPress or Ghost can be resolved", () => {
    expect(resolvePlatform("wordpress")).toBeNull();
    expect(resolvePlatform("ghost")).toBeNull();
    expect(resolvePlatform("webflow")?.format).toBe("web-component");
    expect(resolvePlatform("docs")?.format).toBe("iframe");
    expect(resolvePlatform("other")).toBeNull();
  });
});
