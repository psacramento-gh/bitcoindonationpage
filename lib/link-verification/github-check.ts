import {
  GITHUB_PROOF_GIST_FILENAME,
  haystackContainsProofToken,
} from "@/lib/link-verification/tokens";
import { parseGithubProfileUrl } from "@/lib/link-verification/github-profile";
import type { GithubProofCheckResult } from "@/lib/link-verification/types";

const GITHUB_API = "https://api.github.com";
const FETCH_TIMEOUT_MS = 8_000;
const MAX_BODY_BYTES = 64_000;

type GithubUserResponse = {
  login?: string;
  id?: number;
  type?: string;
  bio?: string | null;
  html_url?: string;
};

type GithubGistFile = {
  filename?: string;
  raw_url?: string;
  size?: number;
};

type GithubGistResponse = {
  files?: Record<string, GithubGistFile>;
  public?: boolean;
};

type GithubReadmeResponse = {
  content?: string;
  encoding?: string;
  size?: number;
};

export type GithubFetcher = (
  url: string,
  init?: RequestInit
) => Promise<Response>;

function githubAuthHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "bitcoindonationpage-link-verify",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function assertAllowedGithubUrl(url: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid GitHub URL.");
  }
  if (parsed.protocol !== "https:") {
    throw new Error("Only HTTPS GitHub URLs are allowed.");
  }
  const host = parsed.hostname.toLowerCase();
  const allowed =
    host === "api.github.com" ||
    host === "gist.githubusercontent.com" ||
    host === "raw.githubusercontent.com";
  if (!allowed) {
    throw new Error("Unexpected GitHub host.");
  }
  return parsed;
}

async function readLimitedText(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) {
    const text = await response.text();
    return text.slice(0, MAX_BODY_BYTES);
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_BODY_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    const remaining = MAX_BODY_BYTES - total;
    if (value.byteLength <= remaining) {
      chunks.push(value);
      total += value.byteLength;
    } else {
      chunks.push(value.slice(0, remaining));
      total += remaining;
      break;
    }
  }
  await reader.cancel().catch(() => undefined);
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

async function githubFetchJson<T>(
  url: string,
  fetchImpl: GithubFetcher
): Promise<{ ok: true; data: T } | { ok: false; status: number }> {
  assertAllowedGithubUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: githubAuthHeaders(),
      signal: controller.signal,
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false, status: response.status };
    }
    const text = await readLimitedText(response);
    return { ok: true, data: JSON.parse(text) as T };
  } finally {
    clearTimeout(timer);
  }
}

async function githubFetchText(
  url: string,
  fetchImpl: GithubFetcher
): Promise<string | null> {
  assertAllowedGithubUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: {
        "User-Agent": "bitcoindonationpage-link-verify",
        Accept: "text/plain",
      },
      signal: controller.signal,
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) return null;
    return readLimitedText(response);
  } finally {
    clearTimeout(timer);
  }
}

function proofFilenames(): Set<string> {
  return new Set([
    GITHUB_PROOF_GIST_FILENAME,
    `${GITHUB_PROOF_GIST_FILENAME}.txt`,
    `${GITHUB_PROOF_GIST_FILENAME}.md`,
  ]);
}

function findProofGistFile(
  gist: GithubGistResponse
): GithubGistFile | null {
  if (!gist.files) return null;
  const names = proofFilenames();
  for (const file of Object.values(gist.files)) {
    const name = file.filename?.trim().toLowerCase();
    if (!name) continue;
    if (names.has(name) && file.raw_url) return file;
  }
  return null;
}

function decodeReadmeContent(readme: GithubReadmeResponse): string | null {
  if (!readme.content || readme.encoding !== "base64") return null;
  try {
    const normalized = readme.content.replace(/\s+/g, "");
    const binary = atob(normalized);
    if (binary.length > MAX_BODY_BYTES) {
      return binary.slice(0, MAX_BODY_BYTES);
    }
    return binary;
  } catch {
    return null;
  }
}

/**
 * Verify that the linked GitHub personal account publishes this page's proof token
 * in bio, a public proof gist, or the profile README.
 */
export async function checkGithubProfileProof(input: {
  url: string;
  proofToken: string;
  fetchImpl?: GithubFetcher;
}): Promise<GithubProofCheckResult> {
  const fetchImpl = input.fetchImpl ?? fetch;
  const parsed = parseGithubProfileUrl(input.url);
  if (!parsed) {
    return {
      ok: false,
      error:
        "Only personal GitHub profile URLs can be verified (for example https://github.com/username). Organization and repository links are not supported.",
    };
  }

  const userResult = await githubFetchJson<GithubUserResponse>(
    `${GITHUB_API}/users/${encodeURIComponent(parsed.login)}`,
    fetchImpl
  );
  if (!userResult.ok) {
    if (userResult.status === 404) {
      return { ok: false, error: "That GitHub profile was not found." };
    }
    if (userResult.status === 403) {
      return {
        ok: false,
        error:
          "GitHub rate-limited this check. Wait a minute and try again, or set GITHUB_TOKEN for higher limits.",
      };
    }
    return {
      ok: false,
      error: "Could not reach GitHub to check this profile. Try again shortly.",
    };
  }

  const user = userResult.data;
  if (user.type !== "User") {
    return {
      ok: false,
      error:
        "That URL belongs to a GitHub organization, not a personal account. Only personal accounts can be verified.",
    };
  }
  if (
    typeof user.login !== "string" ||
    typeof user.id !== "number" ||
    !Number.isFinite(user.id)
  ) {
    return { ok: false, error: "GitHub returned an unexpected profile response." };
  }

  const subjectLogin = user.login;
  const subjectId = String(user.id);
  const canonicalUrl = `https://github.com/${subjectLogin.toLowerCase()}`;

  if (haystackContainsProofToken(user.bio, input.proofToken)) {
    return {
      ok: true,
      method: "bio",
      subjectId,
      subjectLogin,
      canonicalUrl,
    };
  }

  const gistsResult = await githubFetchJson<GithubGistResponse[]>(
    `${GITHUB_API}/users/${encodeURIComponent(subjectLogin)}/gists?per_page=100`,
    fetchImpl
  );
  if (gistsResult.ok) {
    for (const gist of gistsResult.data) {
      if (gist.public === false) continue;
      const file = findProofGistFile(gist);
      if (!file?.raw_url) continue;
      let raw: string | null = null;
      try {
        raw = await githubFetchText(file.raw_url, fetchImpl);
      } catch {
        continue;
      }
      if (haystackContainsProofToken(raw, input.proofToken)) {
        return {
          ok: true,
          method: "gist",
          subjectId,
          subjectLogin,
          canonicalUrl,
        };
      }
    }
  }

  const readmeResult = await githubFetchJson<GithubReadmeResponse>(
    `${GITHUB_API}/repos/${encodeURIComponent(subjectLogin)}/${encodeURIComponent(subjectLogin)}/readme`,
    fetchImpl
  );
  if (readmeResult.ok) {
    const readmeText = decodeReadmeContent(readmeResult.data);
    if (haystackContainsProofToken(readmeText, input.proofToken)) {
      return {
        ok: true,
        method: "readme",
        subjectId,
        subjectLogin,
        canonicalUrl,
      };
    }
  }

  return {
    ok: false,
    error:
      "Proof token not found. Add it to your GitHub bio, a public gist named bitcoindonationpage-proof, or your profile README, then check again.",
  };
}
