import Link from "next/link";
import { PAGE_TITLE_CLASS, SHELL_INNER_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Terms of service",
  description: `Terms of service for ${APP_NAME}.`,
  pathname: "/terms",
  robots: { index: false, follow: false },
});

const SECTION_TITLE_CLASS = "text-base font-medium tracking-tight";
const LIST_CLASS = "list-disc space-y-1 pl-5";

export default function TermsPage() {
  return (
    <article className={`${SHELL_INNER_CLASS} grid gap-8 text-sm leading-6`}>
      <header className="grid gap-3">
        <h1 className={PAGE_TITLE_CLASS}>Terms of service</h1>
        <p className="text-muted-foreground">
          <strong className="font-medium text-foreground">Last updated:</strong> [Publication date]
        </p>
        <p>
          Welcome to {APP_NAME}. This free, open-source service helps individuals and organizations
          create and share pages displaying Bitcoin donation methods.
        </p>
        <p>
          By creating a donation page, you agree to these Terms of Service. Please read them before
          using the service.
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>1. About the Service</h2>
        <p>
          {APP_NAME} allows users to publish Bitcoin payment information through shareable pages,
          links, QR codes, and embeddable components.
        </p>
        <p>
          The service is provided free of charge, without subscriptions, transaction fees, or
          commissions.
        </p>
        <p>
          {APP_NAME} is a noncustodial tool. It does not receive, hold, process, monitor, or confirm
          Bitcoin transactions. Payments take place directly between donors and recipients through
          their respective wallets and payment providers.
        </p>
        <p>The service does not provide financial, investment, legal, or tax advice.</p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>2. Open-Source Software</h2>
        <p>{APP_NAME} is open-source software distributed under the MIT License.</p>
        <p>
          Anyone may copy, modify, distribute, or independently host the software in accordance with
          that license.
        </p>
        <p>
          These Terms govern the service hosted at bitcoindonationpage.org. Independently hosted
          instances are operated by their respective administrators, who are responsible for their
          own services, users, and legal obligations.
        </p>
        <p>
          The open-source license applies to the software, not automatically to content published by
          users.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>3. Eligibility and Acceptable Use</h2>
        <p>
          Individuals, businesses, nonprofits, and other organizations may use {APP_NAME} for lawful
          purposes.
        </p>
        <p>
          Minors may create pages with the permission of a parent or legal guardian, subject to
          applicable law.
        </p>
        <p>Users must not use the service to:</p>
        <ul className={LIST_CLASS}>
          <li>Engage in fraud, scams, impersonation, or deceptive fundraising.</li>
          <li>Publish illegal, malicious, defamatory, or harassing content.</li>
          <li>Infringe intellectual property or other rights.</li>
          <li>Promote or facilitate unlawful activities.</li>
          <li>Distribute spam, malware, or harmful links.</li>
          <li>Abuse, disrupt, or attempt to compromise the service.</li>
        </ul>
        <p>
          The operator may restrict or deactivate pages that violate these rules, subject to
          applicable law.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>4. Creating and Managing Pages</h2>
        <p>Donation pages are managed through an Edit Key generated during creation.</p>
        <p>Users are responsible for securely storing and protecting their Edit Keys.</p>
        <p>
          <strong className="font-medium">Edit Keys cannot be recovered or reset.</strong> Anyone
          possessing a valid Edit Key may be able to manage the associated page.
        </p>
        <p>
          {APP_NAME} does not provide account recovery or technical support for lost or compromised
          Edit Keys.
        </p>
        <p>
          If an Edit Key is lost, the creator may create a new donation page. The creator is
          responsible for updating external links and directing donors to the replacement page.
        </p>
        <p>
          Pages are intended to be easily replaceable. Losing an Edit Key does not automatically
          delete or deactivate the corresponding page.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>5. Responsibility for Published Content</h2>
        <p>
          Page creators are responsible for all information they publish, including descriptions,
          external links, and Bitcoin payment identifiers.
        </p>
        <p>
          Creators must ensure that their information is lawful, accurate, and reasonably up to date.
          Creators are responsible for periodically confirming that published payment identifiers
          remain correct.
        </p>
        <p>{APP_NAME} does not verify:</p>
        <ul className={LIST_CLASS}>
          <li>The identity of page creators or recipients.</li>
          <li>Ownership or control of Bitcoin wallets.</li>
          <li>The legitimacy of donation requests or fundraising campaigns.</li>
          <li>The accuracy or continued validity of payment information.</li>
          <li>The charitable or nonprofit status of recipients.</li>
        </ul>
        <p>
          Publishing a page does not imply endorsement, verification, or approval by {APP_NAME}.
        </p>
        <p>
          Donors should independently verify the identity and payment information of intended
          recipients before sending funds.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>6. Bitcoin Transactions</h2>
        <p>All donations occur directly between donors and recipients.</p>
        <p>
          {APP_NAME} does not act as a payment processor, intermediary, custodian, or escrow
          provider.
        </p>
        <p>
          The service does not track donations, verify payment completion, or maintain transaction
          histories.
        </p>
        <p>
          Bitcoin transactions may be irreversible. Users are responsible for verifying payment
          information, understanding the payment methods they use, and accepting the risks
          associated with cryptocurrency transactions.
        </p>
        <p>
          Because the platform does not control or receive funds, it cannot issue refunds, reverse
          transactions, recover lost payments, or resolve payment disputes.
        </p>
        <p>
          Any disputes concerning donations must be addressed directly between the parties involved.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>7. Sharing and Embedding Donation Pages</h2>
        <p>
          {APP_NAME} provides tools for sharing and embedding donation information on external
          websites and platforms.
        </p>
        <p>
          Depending on the export method, embedded content may either reflect the current hosted page
          or preserve a snapshot of its information at the time of export.
        </p>
        <p>
          Live iframe embeds follow the same availability rules as the hosted page, including
          expiration and reactivation.
        </p>
        <p>
          Static snapshots do not automatically update when the original page changes. Creators must
          regenerate and replace outdated exports when necessary. Static embeds cannot be reliably
          recalled from independently hosted websites.
        </p>
        <p>
          Some embedded components depend on resources hosted by {APP_NAME} and may stop functioning
          if those resources become unavailable.
        </p>
        <p>
          Creators are responsible for maintaining accurate payment information wherever they publish
          or embed it.
        </p>
        <p>
          The operator does not guarantee the continued availability, compatibility, or accuracy of
          exported content.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>8. Content Ownership</h2>
        <p>Creators retain ownership of the content they publish.</p>
        <p>
          By publishing content, creators grant {APP_NAME} a nonexclusive, worldwide, royalty-free
          license to store, display, reproduce, and distribute that content as necessary to operate
          the service and provide its sharing and embedding features.
        </p>
        <p>Creators confirm that they have the necessary rights to publish their content.</p>
        <p>
          This license ends when the content is deleted from the service, except where continued use
          is legally permitted or necessary. Copies previously shared or exported to external
          platforms may remain outside the operator&apos;s control.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>9. Page Availability and Deletion</h2>
        <p>
          Donation pages remain publicly available while their creators periodically confirm that
          payment information is still accurate.
        </p>
        <p>
          Creating a page counts as the initial confirmation when the creator explicitly acknowledges
          that the submitted payment information is correct. Logging in, visiting the management
          dashboard, or editing unrelated page content does not count as confirmation.
        </p>
        <p>
          If payment details are not confirmed within 12 months, the page expires: public payment
          information is hidden. During the following six months, a creator who still has the Edit
          Key may confirm and reactivate the page.
        </p>
        <p>
          After 18 months without confirmation, the page becomes permanently ineligible for recovery
          and associated application records become eligible for automated deletion, even if the
          scheduled cleanup job has not yet run.
        </p>
        <p>Creators may delete their pages earlier using their Edit Keys.</p>
        <p>However, {APP_NAME} does not guarantee permanent storage or availability.</p>
        <p>
          The operator may modify, suspend, or permanently discontinue the service, without
          guaranteeing advance notice or data migration, subject to applicable law.
        </p>
        <p>Users are responsible for maintaining their own copies of important information.</p>
        <p>
          Deleting, expiring, or deactivating a hosted page does not automatically remove copies,
          snapshots, or static embeds previously published on external websites. Newly generated
          static embeds may include a confirmation deadline and stop displaying payment identifiers
          after that date when executed with a current renderer, but this does not provide guaranteed
          remote revocation of earlier exports.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>10. Moderation and Reporting</h2>
        <p>
          {APP_NAME} may deactivate pages when necessary to address suspected fraud, impersonation,
          illegal activity, abuse, security concerns, or violations of these Terms.
        </p>
        <p>Moderation decisions may be initiated by the operator or in response to reports.</p>
        <p>
          The operator retains discretion over moderation decisions, subject to applicable law and
          any legally required procedures, explanations, or remedies.
        </p>
        <p>
          Deactivating a page prevents its normal display through the hosted service but does not
          affect the recipient&apos;s Bitcoin wallet or funds.
        </p>
        <p>
          Users and visitors may report potentially illegal or abusive content using the reporting
          mechanism provided by the service.
        </p>
        <p>Reports will be assessed in accordance with applicable legal requirements.</p>
        <p>
          No general customer support or voluntary account-recovery service is provided. This does
          not affect reporting procedures or remedies required by law.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>11. Third-Party Services</h2>
        <p>
          {APP_NAME} may interact with or link to independent services, including Bitcoin wallets,
          Lightning providers, PayNym services, and external websites.
        </p>
        <p>
          These third parties operate under their own terms, policies, and technical conditions.
        </p>
        <p>
          {APP_NAME} does not endorse or guarantee third-party services or assume responsibility for
          their independent operation.
        </p>
        <p>
          Users are responsible for evaluating third-party services before interacting with them.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>12. Taxes and Legal Compliance</h2>
        <p>
          Donors and recipients are responsible for complying with applicable tax laws, financial
          regulations, reporting requirements, and fundraising restrictions.
        </p>
        <p>
          {APP_NAME} does not calculate taxes, issue tax-deductible donation receipts, or verify
          whether donations qualify for preferential tax treatment.
        </p>
        <p>Using the service does not relieve users of their legal obligations.</p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>13. No Warranties and Limitation of Liability</h2>
        <p>{APP_NAME} is a free, independently maintained open-source project.</p>
        <p>
          The service is provided <strong className="font-medium">&quot;as is&quot; and &quot;as
          available,&quot;</strong>{" "}
          without guarantees of uninterrupted availability, technical accuracy, compatibility,
          security, or fitness for a particular purpose, to the extent permitted by applicable law.
        </p>
        <p>
          Payment identifiers, QR codes, and third-party integrations may contain errors or cease to
          function.
        </p>
        <p>
          Users should independently verify payment information before initiating transactions.
        </p>
        <p>
          The operator does not guarantee maintenance, technical assistance, bug fixes, or continued
          operation.
        </p>
        <p>
          To the extent permitted by applicable law, the operator&apos;s liability is limited.
          Nothing in these Terms excludes or restricts liability for intentional misconduct, gross
          negligence, injury to life, body, or health, or any other liability that cannot lawfully be
          excluded.
        </p>
        <p>
          Where liability for a breach of an essential contractual obligation caused by slight
          negligence may legally be limited, it is limited to foreseeable damage typical for such a
          breach.
        </p>
        <p>Nothing in these Terms limits users&apos; mandatory statutory rights.</p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>14. Privacy</h2>
        <p>
          {APP_NAME} is designed to minimize the personal information required to use the service.
        </p>
        <p>
          Creators do not need to provide an email address or conventional account credentials to
          publish a page.
        </p>
        <p>
          Information deliberately published on donation pages is publicly accessible to anyone with
          the page URL.
        </p>
        <p>
          Operational data may be processed as necessary to provide, maintain, and protect the
          service.
        </p>
        <p>
          Further information is available in the{" "}
          <Link href="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>15. Changes to These Terms</h2>
        <p>
          The operator may update these Terms to reflect changes to the service, its functionality,
          or applicable legal requirements.
        </p>
        <p>Updated Terms will be published on the website with a revision date.</p>
        <p>
          Because the service does not collect creators&apos; contact information, individual
          notifications are not generally provided.
        </p>
        <p>Users are encouraged to review the Terms periodically.</p>
        <p>
          Changes affecting existing users will take effect only as permitted by applicable law.
          Where notification or consent is legally required, those requirements will be respected.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>16. Applicable Law and Disputes</h2>
        <p>
          The service is subject to applicable laws and regulations, including European Union law
          where applicable.
        </p>
        <p>
          Nothing in these Terms limits rights or protections provided by mandatory applicable law.
        </p>
        <p>
          Disputes are subject to the jurisdiction of the competent courts as determined by
          applicable law.
        </p>
        <p>
          The operator does not offer voluntary mediation, arbitration, or a dedicated
          dispute-resolution service. Any legally required complaint procedures or remedies remain
          available.
        </p>
        <p>
          Independently hosted instances of the software are operated by their respective
          administrators and are subject to the legal requirements applicable to those deployments.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className={SECTION_TITLE_CLASS}>17. Contact and Legal Information</h2>
        <p>
          Information about the service operator and legally required contact details is provided in
          the website&apos;s legal notice.
        </p>
        <p>
          Reports concerning potentially illegal or abusive content may be submitted through the
          service&apos;s reporting mechanism.
        </p>
        <p>
          The availability of a reporting mechanism does not imply the provision of general customer
          support.
        </p>
      </section>
    </article>
  );
}
