import { describe, expect, it } from "vitest";
import {
  canonicalGithubProfileUrl,
  isVerifiableGithubProfileUrl,
  parseGithubProfileUrl,
} from "@/lib/link-verification/github-profile";

describe("parseGithubProfileUrl", () => {
  it("accepts personal profile URLs and lowercases the canonical form", () => {
    expect(parseGithubProfileUrl("https://github.com/Alice")).toEqual({
      login: "alice",
      canonicalUrl: "https://github.com/alice",
      profileUrl: "https://github.com/Alice",
    });
    expect(canonicalGithubProfileUrl("https://www.github.com/alice/")).toBe(
      "https://github.com/alice"
    );
    expect(isVerifiableGithubProfileUrl("https://github.com/alice")).toBe(true);
  });

  it("rejects repositories, orgs paths, github.io, and reserved names", () => {
    expect(parseGithubProfileUrl("https://github.com/alice/repo")).toBeNull();
    expect(parseGithubProfileUrl("https://github.com/orgs/acme")).toBeNull();
    expect(parseGithubProfileUrl("https://alice.github.io")).toBeNull();
    expect(parseGithubProfileUrl("https://github.com/settings")).toBeNull();
    expect(parseGithubProfileUrl("https://example.com/alice")).toBeNull();
    expect(isVerifiableGithubProfileUrl("https://github.com/alice/repo")).toBe(
      false
    );
  });
});
