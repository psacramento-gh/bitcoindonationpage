import {
  getPageById,
  listGithubVerificationsDueForRecheck,
  markGithubLinkUnverified,
  markGithubLinkVerified,
  touchGithubLinkCheckAttempt,
  type RecheckLinkVerificationsResult,
} from "@/lib/db/queries";
import { publicPageUrl } from "@/lib/http";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";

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
