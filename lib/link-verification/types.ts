export const LINK_VERIFICATION_PROVIDERS = ["github"] as const;
export type LinkVerificationProvider =
  (typeof LINK_VERIFICATION_PROVIDERS)[number];

export const LINK_VERIFICATION_METHODS = [
  "profile_link",
  "gist",
  "bio",
  "readme",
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
      method: LinkVerificationMethod;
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
