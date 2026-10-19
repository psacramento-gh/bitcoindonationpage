export const LINK_VERIFICATION_PROVIDERS = ["github", "domain"] as const;
export type LinkVerificationProvider =
  (typeof LINK_VERIFICATION_PROVIDERS)[number];

export const GITHUB_LINK_VERIFICATION_METHODS = [
  "profile_link",
  "gist",
  "bio",
  "readme",
] as const;
export type GithubLinkVerificationMethod =
  (typeof GITHUB_LINK_VERIFICATION_METHODS)[number];

export const DOMAIN_LINK_VERIFICATION_METHODS = [
  "dns_txt",
  "well_known",
] as const;
export type DomainLinkVerificationMethod =
  (typeof DOMAIN_LINK_VERIFICATION_METHODS)[number];

export const LINK_VERIFICATION_METHODS = [
  ...GITHUB_LINK_VERIFICATION_METHODS,
  ...DOMAIN_LINK_VERIFICATION_METHODS,
] as const;
export type LinkVerificationMethod =
  (typeof LINK_VERIFICATION_METHODS)[number];

export const LINK_VERIFICATION_STATUSES = ["unverified", "verified"] as const;
export type LinkVerificationStatus =
  (typeof LINK_VERIFICATION_STATUSES)[number];

/** Public-facing verification state for a single external link. */
export type LinkVerificationView = {
  linkUrl: string;
  provider: LinkVerificationProvider;
  status: LinkVerificationStatus;
  method: LinkVerificationMethod | null;
  subjectLogin: string | null;
  verifiedAt: Date | null;
  lastCheckedAt: Date | null;
};

/** Manage UI payload including the proof token (never sent to public pages). */
export type LinkVerificationManageView = LinkVerificationView & {
  proofToken: string;
};

export type GithubProofCheckResult =
  | {
      ok: true;
      method: GithubLinkVerificationMethod;
      subjectId: string;
      subjectLogin: string;
      canonicalUrl: string;
    }
  | {
      ok: false;
      error: string;
      /**
       * When false, GitHub was unreachable / rate-limited / otherwise incomplete.
       * Recheck must keep the prior verified badge; only conclusive failures
       * (proof absent, profile gone, org account) may downgrade.
       */
      conclusive: boolean;
    };

export type DomainProofCheckResult =
  | {
      ok: true;
      method: DomainLinkVerificationMethod;
      hostname: string;
      canonicalUrl: string;
    }
  | {
      ok: false;
      error: string;
      /**
       * When false, DNS or the well-known fetch was incomplete. Recheck must
       * keep the prior verified badge; only conclusive missing proofs downgrade.
       */
      conclusive: boolean;
    };
