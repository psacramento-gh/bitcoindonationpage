import { describe, expect, it } from "vitest";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";
import type { GithubFetcher } from "@/lib/link-verification/github-check";

const TOKEN = "bdp-verify=abc123-secretproof";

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
        bio: TOKEN,
      });
    const result = await checkGithubProfileProof({
      url: "https://github.com/acme",
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/organization/i);
    }
  });

  it("verifies a token in the profile bio", async () => {
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "Alice",
          id: 42,
          type: "User",
          bio: `Building stuff ${TOKEN}`,
        });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result).toEqual({
      ok: true,
      method: "bio",
      subjectId: "42",
      subjectLogin: "Alice",
      canonicalUrl: "https://github.com/alice",
    });
  });

  it("verifies a public proof gist", async () => {
    const rawUrl =
      "https://gist.githubusercontent.com/alice/abc/raw/bitcoindonationpage-proof";
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "alice",
          id: 7,
          type: "User",
          bio: null,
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
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.method).toBe("gist");
    }
  });

  it("does not verify when the token is missing", async () => {
    const fetchImpl: GithubFetcher = async (url) => {
      if (url.includes("/users/alice") && !url.includes("/gists")) {
        return jsonResponse({
          login: "alice",
          id: 7,
          type: "User",
          bio: "nope",
        });
      }
      if (url.includes("/gists")) return jsonResponse([]);
      if (url.includes("/readme")) return jsonResponse({}, 404);
      throw new Error(`Unexpected fetch: ${url}`);
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice",
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
  });

  it("rejects repository URLs before calling GitHub", async () => {
    let called = false;
    const fetchImpl: GithubFetcher = async () => {
      called = true;
      return jsonResponse({});
    };
    const result = await checkGithubProfileProof({
      url: "https://github.com/alice/repo",
      proofToken: TOKEN,
      fetchImpl,
    });
    expect(result.ok).toBe(false);
    expect(called).toBe(false);
  });
});
