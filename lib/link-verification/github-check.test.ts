import { describe, expect, it } from "vitest";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";
import type { GithubFetcher } from "@/lib/link-verification/github-check";

const TOKEN = "bdp-verify=abc123-secretproof";
const PAGE_URL = "https://donations.example.com/t6hbnu/alice-page";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function textResponse(data: string, status = 200): Response {
  return new Response(data, {
    status,
    headers: { "Content-Type": "text/plain" },
  });
}

describe("checkGithubProfileProof", () => {
  it("rejects organization accounts", async () => {
    const fetchImpl: GithubFetcher = async () =>
      jsonResponse({
        login: "acme",
        id: 99,
        type: "Organization",
        blog: PAGE_URL,
      });
    const result = await checkGithubProfileProof({
      url: "https://github.com/acme",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/organization/i);
      expect(result.conclusive).toBe(true);
    }
  });

  it("treats GitHub rate limits as inconclusive", async () => {
    const fetchImpl: GithubFetcher = async () =>
      new Response("rate limited", { status: 403 });
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.conclusive).toBe(false);
      expect(result.error).toMatch(/rate-limited/i);
    }
  });

  it("verifies when the Website field links back to the donation page", async () => {
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/users/alice") && !url.includes("/social") && !url.includes("/gists")) {
        return jsonResponse({
          login: "Alice",
          id: 42,
          type: "User",
          bio: null,
          blog: PAGE_URL,
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result).toEqual({
      ok: true,
      method: "profile_link",
      subjectId: "42",
      subjectLogin: "Alice",
      canonicalUrl: "https://github.com/alice",
    });
  });

  it("verifies a social profile link back to the donation page", async () => {
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/social_accounts")) {
        return jsonResponse([
          { provider: "twitter", url: "https://x.com/alice" },
          { provider: "generic", url: `${PAGE_URL}/` },
        ]);
      }
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "alice",
          id: 7,
          type: "User",
          bio: null,
          blog: "https://alice.dev",
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.method).toBe("profile_link");
    }
  });

  it("falls back to a public proof gist when no profile link exists", async () => {
    const rawUrl =
      "https://gist.githubusercontent.com/alice/abc/raw/bitcoindonationpage-proof";
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/social_accounts")) return jsonResponse([]);
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "alice",
          id: 7,
          type: "User",
          bio: null,
          blog: "",
        });
      }
      if (url.includes("/users/alice/gists")) {
        return jsonResponse([
          {
            public: true,
            files: {
              "bitcoindonationpage-proof": {
                filename: "bitcoindonationpage-proof",
                raw_url: rawUrl,
              },
            },
          },
        ]);
      }
      if (url === rawUrl) {
        return textResponse(TOKEN);
      }
      if (url.includes("/readme")) {
        return jsonResponse({}, 404);
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.method).toBe("gist");
    }
  });

  it("does not verify when the page URL and token are both missing", async () => {
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/social_accounts")) return jsonResponse([]);
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "alice",
          id: 7,
          type: "User",
          bio: "nope",
          blog: "https://alice.dev",
        });
      }
      if (url.includes("/gists")) return jsonResponse([]);
      if (url.includes("/readme")) return jsonResponse({}, 404);
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.conclusive).toBe(true);
    }
  });

  it("rejects repository URLs before calling GitHub", async () => {
    let called = false;
    const fetchImpl: GithubFetcher = async () => {
      called = true;
      return jsonResponse({});
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice/repo",
      expectedPageUrl: PAGE_URL,
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    expect(called).toBe(false);
  });
});
