import { describe, expect, it } from "vitest";
import { urlsMatchDonationPage } from "@/lib/link-verification/page-url-match";

const PAGE = "https://donations.example.com/t6hbnu/my-page";

describe("urlsMatchDonationPage", () => {
  it("matches http/https and trailing slash variants", () => {
    expect(urlsMatchDonationPage(PAGE, PAGE)).toBe(true);
    expect(urlsMatchDonationPage(`${PAGE}/`, PAGE)).toBe(true);
    expect(
      urlsMatchDonationPage("http://donations.example.com/t6hbnu/my-page", PAGE)
    ).toBe(true);
    expect(
      urlsMatchDonationPage(
        "https://www.donations.example.com/t6hbnu/my-page",
        PAGE
      )
    ).toBe(true);
  });

  it("rejects different pages or hosts", () => {
    expect(
      urlsMatchDonationPage(
        "https://donations.example.com/other/my-page",
        PAGE
      )
    ).toBe(false);
    expect(
      urlsMatchDonationPage("https://evil.example.com/t6hbnu/my-page", PAGE)
    ).toBe(false);
    expect(urlsMatchDonationPage("https://x.com/someone", PAGE)).toBe(false);
    expect(urlsMatchDonationPage(null, PAGE)).toBe(false);
  });
});
