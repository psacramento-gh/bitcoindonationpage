import { EXAMPLE_PAGE_SLUG } from "@/lib/constants";
import type { PageContent } from "@/lib/types";

/** Homepage preview content when the live example page is unavailable locally. */
export const EXAMPLE_PAGE_PREVIEW: PageContent = {
  slug: EXAMPLE_PAGE_SLUG,
  title: "Support my work",
  intro: "Independent research about privacy and Bitcoin",
  links: [],
  lightningAddress: "you@example.com",
  bolt12Offer: "lno1qgsqvgnwgcg35z6ee2h3yczraddm72xrfua9uve2rlrm9deu7xyfzrcgqgn3qzqgq",
  bolt12Bip353Address: null,
  silentPaymentAddress: "sp1qqgste7k9hx0qjm4lk7ndnjqgxw85kkjhy0gjc5fcv6p6ln8muddsxq2vxvya",
  bip47Paynym: null,
  bip47PaymentCode:
    "PM8TJL9vy9y8FJg2K6P9sR3mN4bV7cX1zA5dE8fG0hI2jK4lM6nO8pQ0rS2tU4vW6xY8z",
};
