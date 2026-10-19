import { canonicalDomainLinkUrl } from "@/lib/link-verification/domain";
import { canonicalGithubProfileUrl } from "@/lib/link-verification/github-profile";
import type { LinkVerificationView } from "@/lib/link-verification/types";

/** Key used to associate a page link URL with a stored verification row. */
export function verificationLinkKey(url: string): string {
  return (
    canonicalGithubProfileUrl(url) ??
    canonicalDomainLinkUrl(url) ??
    url.trim()
  );
}

export function findVerificationForUrl<T extends LinkVerificationView>(
  verifications: T[],
  url: string
): T | undefined {
  const key = verificationLinkKey(url);
  return verifications.find((item) => verificationLinkKey(item.linkUrl) === key);
}
