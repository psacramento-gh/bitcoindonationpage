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
