import { PAGE_TITLE_CLASS, SHELL_INNER_CLASS } from "@/components/site-chrome";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Terms of service",
  description: "Terms of service for Bitcoin Donation Page.",
  pathname: "/terms",
  robots: { index: false, follow: false },
});

export default function TermsPage() {
  return (
    <article className={`${SHELL_INNER_CLASS} grid gap-6 text-sm leading-6`}>
      <h1 className={PAGE_TITLE_CLASS}>Terms of service</h1>
      <p>Coming soon before launch.</p>
    </article>
  );
}
