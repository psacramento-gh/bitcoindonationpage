import { describe, expect, it } from "vitest";
import {
  isPublicDonationPathname,
  publicEmbedPath,
  publicPagePath,
} from "@/lib/page-urls";

describe("page urls", () => {
  it("builds public and embed paths", () => {
    expect(publicPagePath("7k3m2q", "creator")).toBe("/7k3m2q/creator");
    expect(publicEmbedPath("7k3m2q", "creator")).toBe("/7k3m2q/creator/embed");
  });

  it("detects public donation pathnames", () => {
    expect(isPublicDonationPathname("/7k3m2q/creator")).toBe(true);
    expect(isPublicDonationPathname("/7k3m2q/creator/embed")).toBe(true);
    expect(isPublicDonationPathname("/")).toBe(false);
    expect(isPublicDonationPathname("/create")).toBe(false);
    expect(isPublicDonationPathname("/admin")).toBe(false);
    expect(isPublicDonationPathname("/report")).toBe(false);
    expect(isPublicDonationPathname("/visit")).toBe(false);
  });
});
