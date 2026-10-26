import type {
  LinkVerificationMethod,
  LinkVerificationView,
} from "@/lib/link-verification/types";
import { formatLifecycleDate } from "@/lib/page-lifecycle";

function asDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function githubVerificationBadgeLabel(
  verification: Pick<LinkVerificationView, "subjectLogin" | "status">
): string {
  if (verification.status !== "verified") return "";
  if (verification.subjectLogin) {
    return `GitHub account connected: @${verification.subjectLogin}`;
  }
  return "GitHub account connected";
}

export function domainVerificationBadgeLabel(
  verification: Pick<LinkVerificationView, "subjectLogin" | "status">
): string {
  if (verification.status !== "verified") return "";
  if (verification.subjectLogin) {
    return `Domain control verified: ${verification.subjectLogin}`;
  }
  return "Domain control verified";
}

export function verificationBadgeLabel(
  verification: Pick<
    LinkVerificationView,
    "provider" | "subjectLogin" | "status"
  >
): string {
  if (verification.provider === "domain") {
    return domainVerificationBadgeLabel(verification);
  }
  if (verification.provider === "github") {
    return githubVerificationBadgeLabel(verification);
  }
  return "";
}

export function githubVerificationMethodLabel(
  method: LinkVerificationMethod | null
): string {
  switch (method) {
    case "profile_link":
      return "Website or social profile link back to this donation page";
    case "gist":
      return "public gist named bitcoindonationpage-proof";
    case "bio":
      return "GitHub profile bio";
    case "readme":
      return "GitHub profile README";
    default:
      return "GitHub proof";
  }
}

export function domainVerificationMethodLabel(
  method: LinkVerificationMethod | null
): string {
  switch (method) {
    case "dns_txt":
      return "DNS TXT record";
    case "well_known":
      return ".well-known proof file";
    default:
      return "domain proof";
  }
}

export function githubVerificationHowText(
  verification: Pick<
    LinkVerificationView,
    "method" | "subjectLogin" | "verifiedAt"
  >
): string {
  const method = githubVerificationMethodLabel(verification.method);
  const account = verification.subjectLogin
    ? `@${verification.subjectLogin}`
    : "this GitHub account";
  const verifiedAt = asDate(verification.verifiedAt);
  const when = verifiedAt
    ? ` Verified on ${formatLifecycleDate(verifiedAt)}.`
    : "";
  if (verification.method === "profile_link") {
    return `Control of ${account} was checked because that GitHub profile lists this donation page under Website or Link to social profile.${when} This does not prove real-world identity, ownership of Bitcoin payment methods, or that donations will be delivered.`;
  }
  return `Control of ${account} was checked by finding a page-specific proof token in the ${method}.${when} This does not prove real-world identity, ownership of Bitcoin payment methods, or that donations will be delivered.`;
}

export function domainVerificationHowText(
  verification: Pick<
    LinkVerificationView,
    "method" | "subjectLogin" | "verifiedAt"
  >
): string {
  const host = verification.subjectLogin || "this domain";
  const method = domainVerificationMethodLabel(verification.method);
  const verifiedAt = asDate(verification.verifiedAt);
  const when = verifiedAt
    ? ` Verified on ${formatLifecycleDate(verifiedAt)}.`
    : "";
  return `Control of ${host} was checked via a ${method} containing a page-specific proof token.${when} This establishes control of the hostname only — not authorship of a particular page path, real-world identity, ownership of Bitcoin payment methods, or that donations will be delivered.`;
}

export function verificationHowText(
  verification: Pick<
    LinkVerificationView,
    "provider" | "method" | "subjectLogin" | "verifiedAt"
  >
): string {
  if (verification.provider === "domain") {
    return domainVerificationHowText(verification);
  }
  return githubVerificationHowText(verification);
}

/** Compact method label for admin secondary text (empty when unknown). */
export function verificationMethodLabel(
  verification: Pick<LinkVerificationView, "provider" | "method">
): string {
  if (!verification.method) return "";
  if (verification.provider === "domain") {
    return domainVerificationMethodLabel(verification.method);
  }
  if (verification.provider === "github") {
    return githubVerificationMethodLabel(verification.method);
  }
  return "";
}
