import { PAGE_TITLE_CLASS, SHELL_INNER_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Privacy",
  pathname: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className={`${SHELL_INNER_CLASS} grid gap-6 text-sm leading-6`}>
      <h1 className={PAGE_TITLE_CLASS}>Privacy</h1>
      <p>
        {APP_NAME} is designed so anyone can publish a Bitcoin donation page without creating an account.
        No account or personal information is required.
      </p>
      <p>
        Public page content is stored, including the title, introduction, optional external links, chosen URL slug, and the public payment identifiers you provide. Those identifiers are shown on the public page so donors can pay you directly.
      </p>
      <p>
        The raw Edit Key is not stored. The service stores only a one-way verifier used to recognize that key later. If the Edit Key is lost, it cannot be recovered.
      </p>
      <p>
        To reduce the risk of donations to abandoned payment destinations, creators must periodically confirm that their payment information remains accurate. The service stores confirmation timestamps and lifecycle deadlines for that purpose. Pages become inactive after 12 months without confirmation and become eligible for permanent deletion after 18 months without confirmation. Associated application records are deleted during automated cleanup. Infrastructure logs and database backups may have separate retention periods and are not immediately erased by that cleanup.
      </p>
      <p>
        Creators can delete their pages earlier at any time using their Edit Key. Automatic deletion does not replace applicable privacy rights, including erasure requests, which can still be exercised independently of the automatic deletion schedule. Privacy-related requests may be sent to{" "}
        <a href="mailto:psacramento@proton.me" className="underline underline-offset-4">
          psacramento@proton.me
        </a>
        .
      </p>
      <p>
        The service does not track Bitcoin payments, does not confirm donations, and does not custody funds. Payments go from the donor to the recipient wallet. If a donor uses a browser Lightning wallet (WebLN), the wallet talks to the Lightning Address provider. This site does not fetch invoices, does not observe whether a payment succeeded, and does not route Lightning requests through a third-party proxy.
      </p>
      <p>
        The site operator may deactivate a page so {APP_NAME} no longer hosts or displays it.
        Deactivation does not affect the recipient&apos;s wallet, Lightning Address, or Bitcoin
        funds, and the operator does not take custody of payments.
      </p>
      <p>
        Infrastructure providers such as the host and database may process standard operational request data needed to run the website. Donation pages default to <code>noindex</code>. Public pages remain reachable by anyone who knows the URL while they are active.
      </p>
    </article>
  );
}
