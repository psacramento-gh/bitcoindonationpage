import { EXAMPLE_PAGE_SLUG } from "@/lib/constants";
import type { LinkVerificationView } from "@/lib/link-verification/types";
import type { PageContent } from "@/lib/types";

/** Homepage preview content when the live example page is unavailable locally. */
export const EXAMPLE_PAGE_PREVIEW: PageContent & {
  paymentDetailsConfirmedAt: Date;
} = {
  slug: EXAMPLE_PAGE_SLUG,
  title: "Support my work",
  intro: "Independent research about privacy and Bitcoin",
  links: [
    { label: "Website", url: "https://psacramento.com" },
    { label: "GitHub", url: "https://github.com/psacramento-gh" },
    { label: "X", url: "https://x.com/psacramento" },
  ],
  accentColor: "orange",
  lightningAddress: "you@example.com",
  bolt12Offer: "lno1qgsqvgnwgcg35z6ee2h3yczraddm72xrfua9uve2rlrm9deu7xyfzrcgqgn3qzqgq",
  bolt12Bip353Address: null,
  silentPaymentAddress: "sp1qqgste7k9hx0qjm4lk7ndnjqgxw85kkjhy0gjc5fcv6p6ln8muddsxq2vxvya",
  bip47Paynym: null,
  bip47PaymentCode:
    "PM8TJL9vy9y8FJg2K6P9sR3mN4bV7cX1zA5dE8fG0hI2jK4lM6nO8pQ0rS2tU4vW6xY8z",
  showPaymentMethodDetails: true,
  paymentDetailsConfirmedAt: new Date("2026-10-20T00:00:00.000Z"),
};

/**
 * Sample verified-link badges for the offline homepage preview so the sample
 * still demonstrates verification when the live example page is unavailable.
 */
export const EXAMPLE_PAGE_PREVIEW_VERIFICATIONS: LinkVerificationView[] = [
  {
    linkUrl: "https://psacramento.com",
    provider: "domain",
    status: "verified",
    method: "dns_txt",
    subjectLogin: null,
    verifiedAt: new Date("2026-10-01T00:00:00.000Z"),
    lastCheckedAt: new Date("2026-10-01T00:00:00.000Z"),
  },
  {
    linkUrl: "https://github.com/psacramento-gh",
    provider: "github",
    status: "verified",
    method: "profile_link",
    subjectLogin: "psacramento-gh",
    verifiedAt: new Date("2026-10-01T00:00:00.000Z"),
    lastCheckedAt: new Date("2026-10-01T00:00:00.000Z"),
  },
];
