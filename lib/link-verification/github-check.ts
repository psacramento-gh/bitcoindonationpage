import {
  GITHUB_PROOF_GIST_FILENAME,
  haystackContainsProofToken,
} from "@/lib/link-verification/tokens";
import { parseGithubProfileUrl } from "@/lib/link-verification/github-profile";
import { urlsMatchDonationPage } from "@/lib/link-verification/page-url-match";
import type {
  GithubLinkVerificationMethod,
  GithubProofCheckResult,
} from "@/lib/link-verification/types";

const GITHUB_API = "https://api.github.com";
const FETCH_TIMEOUT_MS = 8_000;
const MAX_BODY_BYTES = 64_000;

type GithubUserResponse = {
  login?: string;
  id?: number;
  type?: string;
  bio?: string | null;
  blog?: string | null;
  html_url?: string;
};

type GithubSocialAccount = {
  provider?: string;
  url?: string;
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

function fail(
  error: string,
  conclusive: boolean
): Extract<GithubProofCheckResult, { ok: false }> {
  return { ok: false, error, conclusive };
}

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

function isTransientGithubStatus(status: number): boolean {
  return status === 403 || status === 429 || status >= 500;
}

/**
 * Verify that the linked GitHub personal account points back at this donation
 * page (Website or social profile link). Token-in-gist/bio/README remains a
 * fallback for accounts that prefer not to surface the page URL publicly.
 */
export async function checkGithubProfileProof(input: {
  url: string;
  expectedPageUrl: string;
  proofToken: string;
  fetchImpl?: GithubFetcher;
}): Promise<GithubProofCheckResult> {
  const fetchImpl = input.fetchImpl ?? fetch;
  const parsed = parseGithubProfileUrl(input.url);
  if (!parsed) {
    return fail(
      "Only personal GitHub profile URLs can be verified (for example https://github.com/username). Organization and repository links are not supported.",
      true
    );
  }

  let userResult: Awaited<ReturnType<typeof githubFetchJson<GithubUserResponse>>>;
  try {
    userResult = await githubFetchJson<GithubUserResponse>(
      `${GITHUB_API}/users/${encodeURIComponent(parsed.login)}`,
      fetchImpl
    );
  } catch {
    return fail(
      "Could not reach GitHub to check this profile. Try again shortly.",
      false
    );
  }

  if (!userResult.ok) {
    if (userResult.status === 404) {
      return fail("That GitHub profile was not found.", true);
    }
    if (isTransientGithubStatus(userResult.status)) {
      return fail(
        "GitHub rate-limited this check. Wait a minute and try again, or set GITHUB_TOKEN for higher limits.",
        false
      );
    }
    return fail(
      "Could not reach GitHub to check this profile. Try again shortly.",
      false
    );
  }

  const user = userResult.data;
  if (user.type !== "User") {
    return fail(
      "That URL belongs to a GitHub organization, not a personal account. Only personal accounts can be verified.",
      true
    );
  }
  if (
    typeof user.login !== "string" ||
    typeof user.id !== "number" ||
    !Number.isFinite(user.id)
  ) {
    return fail("GitHub returned an unexpected profile response.", false);
  }

  const subjectLogin = user.login;
  const subjectId = String(user.id);
  const canonicalUrl = `https://github.com/${subjectLogin.toLowerCase()}`;
  const success = (
    method: GithubLinkVerificationMethod
  ): GithubProofCheckResult => ({
    ok: true,
    method,
    subjectId,
    subjectLogin,
    canonicalUrl,
  });

  if (urlsMatchDonationPage(user.blog, input.expectedPageUrl)) {
    return success("profile_link");
  }

  let socialResult: Awaited<
    ReturnType<typeof githubFetchJson<GithubSocialAccount[]>>
  >;
  try {
    socialResult = await githubFetchJson<GithubSocialAccount[]>(
      `${GITHUB_API}/users/${encodeURIComponent(subjectLogin)}/social_accounts`,
      fetchImpl
    );
  } catch {
    return fail(
      "Could not reach GitHub to check this profile. Try again shortly.",
      false
    );
  }
  if (!socialResult.ok) {
    if (isTransientGithubStatus(socialResult.status)) {
      return fail(
        "GitHub rate-limited this check. Wait a minute and try again, or set GITHUB_TOKEN for higher limits.",
        false
      );
    }
    // Non-transient failure listing social accounts — still try token methods.
  } else {
    for (const account of socialResult.data) {
      if (urlsMatchDonationPage(account.url, input.expectedPageUrl)) {
        return success("profile_link");
      }
    }
  }

  if (haystackContainsProofToken(user.bio, input.proofToken)) {
    return success("bio");
  }

  let gistsResult: Awaited<
    ReturnType<typeof githubFetchJson<GithubGistResponse[]>>
  >;
  try {
    gistsResult = await githubFetchJson<GithubGistResponse[]>(
      `${GITHUB_API}/users/${encodeURIComponent(subjectLogin)}/gists?per_page=100`,
      fetchImpl
    );
  } catch {
    return fail(
      "Could not reach GitHub to check this profile. Try again shortly.",
      false
    );
  }
  if (!gistsResult.ok) {
    if (isTransientGithubStatus(gistsResult.status)) {
      return fail(
        "GitHub rate-limited this check. Wait a minute and try again, or set GITHUB_TOKEN for higher limits.",
        false
      );
    }
  } else {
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
        return success("gist");
      }
    }
  }

  let readmeResult: Awaited<
    ReturnType<typeof githubFetchJson<GithubReadmeResponse>>
  >;
  try {
    readmeResult = await githubFetchJson<GithubReadmeResponse>(
      `${GITHUB_API}/repos/${encodeURIComponent(subjectLogin)}/${encodeURIComponent(subjectLogin)}/readme`,
      fetchImpl
    );
  } catch {
    return fail(
      "Could not reach GitHub to check this profile. Try again shortly.",
      false
    );
  }
  if (!readmeResult.ok) {
    if (isTransientGithubStatus(readmeResult.status)) {
      return fail(
        "GitHub rate-limited this check. Wait a minute and try again, or set GITHUB_TOKEN for higher limits.",
        false
      );
    }
    // 404 = no profile README; treat as absence for that method.
  } else {
    const readmeText = decodeReadmeContent(readmeResult.data);
    if (haystackContainsProofToken(readmeText, input.proofToken)) {
      return success("readme");
    }
  }

  // If a required profile-link source (social accounts) never completed, do not
  // claim the proof is absent — the URL may live only in that list.
  if (!socialResult.ok) {
    return fail(
      "Could not finish checking GitHub social profile links. Try again shortly.",
      false
    );
  }

  return fail(
    "Donation page URL not found on that GitHub profile. Add it under Website or Link to social profile, save on GitHub, then check again.",
    true
  );
}
