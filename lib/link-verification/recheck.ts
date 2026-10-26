import {
  getPageById,
  listDomainVerificationsDueForRecheck,
  listGithubVerificationsDueForRecheck,
  markDomainLinkUnverified,
  markDomainLinkVerified,
  markGithubLinkUnverified,
  markGithubLinkVerified,
  touchDomainLinkCheckAttempt,
  touchGithubLinkCheckAttempt,
  type RecheckLinkVerificationsResult,
} from "@/lib/db/queries";
import { publicPageUrl } from "@/lib/http";
import { checkDomainProof } from "@/lib/link-verification/domain-check";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";

function emptyResult(attempted = 0): RecheckLinkVerificationsResult {
  return {
    checked: 0,
    downgraded: 0,
    stillVerified: 0,
    inconclusive: 0,
    attempted,
  };
}

function mergeResults(
  ...parts: RecheckLinkVerificationsResult[]
): RecheckLinkVerificationsResult {
  return parts.reduce(
    (acc, part) => ({
      checked: acc.checked + part.checked,
      downgraded: acc.downgraded + part.downgraded,
      stillVerified: acc.stillVerified + part.stillVerified,
      inconclusive: acc.inconclusive + part.inconclusive,
      attempted: acc.attempted + part.attempted,
    }),
    emptyResult()
  );
}

/**
 * Background re-validation for verified GitHub links whose last check is stale.
 * Rate limits and other incomplete checks leave the badge in place.
 */
export async function recheckDueGithubLinkVerifications(input?: {
  now?: Date;
  limit?: number;
}): Promise<RecheckLinkVerificationsResult> {
  const due = await listGithubVerificationsDueForRecheck(input);
  let checked = 0;
  let downgraded = 0;
  let stillVerified = 0;
  let inconclusive = 0;

  for (const row of due) {
    checked += 1;
    const page = await getPageById(row.pageId);
    if (!page) {
      await markGithubLinkUnverified({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        error: "Page no longer exists.",
      });
      downgraded += 1;
      continue;
    }
    const result = await checkGithubProfileProof({
      url: row.linkUrl,
      expectedPageUrl: publicPageUrl(page.publicCode, page.slug),
      proofToken: row.proofToken,
    });
    if (result.ok) {
      // mark*Verified preserves the original verifiedAt (COALESCE) and refreshes lastCheckedAt.
      await markGithubLinkVerified({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        method: result.method,
        subjectId: result.subjectId,
        subjectLogin: result.subjectLogin,
      });
      stillVerified += 1;
      continue;
    }
    if (!result.conclusive) {
      await touchGithubLinkCheckAttempt({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        error: result.error,
      });
      inconclusive += 1;
      stillVerified += 1;
      continue;
    }
    await markGithubLinkUnverified({
      pageId: row.pageId,
      linkUrl: row.linkUrl,
      error: result.error,
    });
    downgraded += 1;
  }

  return {
    checked,
    downgraded,
    stillVerified,
    inconclusive,
    attempted: due.length,
  };
}

/**
 * Background re-validation for verified domain links whose last check is stale.
 */
export async function recheckDueDomainLinkVerifications(input?: {
  now?: Date;
  limit?: number;
}): Promise<RecheckLinkVerificationsResult> {
  const due = await listDomainVerificationsDueForRecheck(input);
  let checked = 0;
  let downgraded = 0;
  let stillVerified = 0;
  let inconclusive = 0;

  for (const row of due) {
    checked += 1;
    const page = await getPageById(row.pageId);
    if (!page) {
      await markDomainLinkUnverified({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        error: "Page no longer exists.",
      });
      downgraded += 1;
      continue;
    }
    const result = await checkDomainProof({
      url: row.linkUrl,
      proofToken: row.proofToken,
    });
    if (result.ok) {
      // mark*Verified preserves the original verifiedAt (COALESCE) and refreshes lastCheckedAt.
      await markDomainLinkVerified({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        method: result.method,
        hostname: result.hostname,
      });
      stillVerified += 1;
      continue;
    }
    if (!result.conclusive) {
      await touchDomainLinkCheckAttempt({
        pageId: row.pageId,
        linkUrl: row.linkUrl,
        error: result.error,
      });
      inconclusive += 1;
      stillVerified += 1;
      continue;
    }
    await markDomainLinkUnverified({
      pageId: row.pageId,
      linkUrl: row.linkUrl,
      error: result.error,
    });
    downgraded += 1;
  }

  return {
    checked,
    downgraded,
    stillVerified,
    inconclusive,
    attempted: due.length,
  };
}

/** Recheck due GitHub and domain verifications (used by the daily cron). */
export async function recheckDueLinkVerifications(input?: {
  now?: Date;
  limit?: number;
}): Promise<RecheckLinkVerificationsResult> {
  const limit = input?.limit ?? 40;
  // Give each provider half up front, then reallocate unused capacity so a
  // single-provider backlog still fills the full batch (and cron keep-going).
  const perProvider = Math.max(1, Math.floor(limit / 2));
  const githubFirst = await recheckDueGithubLinkVerifications({
    now: input?.now,
    limit: perProvider,
  });
  const domainFirst = await recheckDueDomainLinkVerifications({
    now: input?.now,
    limit: perProvider,
  });
  const unusedFromGithub = Math.max(0, perProvider - githubFirst.attempted);
  const unusedFromDomain = Math.max(0, perProvider - domainFirst.attempted);
  const githubExtra =
    unusedFromDomain > 0
      ? await recheckDueGithubLinkVerifications({
          now: input?.now,
          limit: unusedFromDomain,
        })
      : emptyResult();
  const domainExtra =
    unusedFromGithub > 0
      ? await recheckDueDomainLinkVerifications({
          now: input?.now,
          limit: unusedFromGithub,
        })
      : emptyResult();
  return mergeResults(githubFirst, domainFirst, githubExtra, domainExtra);
}
