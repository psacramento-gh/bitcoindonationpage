import {
  listGithubVerificationsDueForRecheck,
  markGithubLinkUnverified,
  markGithubLinkVerified,
  type RecheckLinkVerificationsResult,
} from "@/lib/db/queries";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";

/**
 * Background re-validation for verified GitHub links whose last check is stale.
 */
export async function recheckDueGithubLinkVerifications(input?: {
  now?: Date;
  limit?: number;
}): Promise<RecheckLinkVerificationsResult> {
  const due = await listGithubVerificationsDueForRecheck(input);
  let checked = 0;
  let downgraded = 0;
  let stillVerified = 0;

  for (const row of due) {
    checked += 1;
    const result = await checkGithubProfileProof({
      url: row.linkUrl,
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
    attempted: due.length,
  };
}
