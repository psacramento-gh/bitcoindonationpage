const differentiators = [
  {
    title: "Completely free",
    body: "Create and maintain your Bitcoin donation page without subscriptions, paid features or platform fees.",
    note: "Bitcoin network fees and wallet provider fees may still apply.",
  },
  {
    title: "No personal data required",
    body: "Create a donation page without a conventional user account, mandatory email address or identity verification.",
    note: "Information you voluntarily publish on your donation page may be publicly accessible.",
  },
  {
    title: "Direct and non-custodial",
    body: "Donations go directly to the payment destinations you configure. Bitcoin Donation Page never receives or holds those funds.",
    note: "Control over received funds depends on the wallet or payment service you use.",
  },
  {
    title: "Privacy by design",
    body: "Choose from Bitcoin payment methods with different privacy-enhancing capabilities.",
    note: "Bitcoin is not inherently anonymous, and privacy properties differ between payment methods.",
  },
  {
    title: "Simple by design",
    body: "Create a donation page without programming knowledge or operating dedicated payment infrastructure.",
    note: "A compatible Bitcoin wallet or payment destination is required.",
  },
  {
    title: "Open-source software",
    body: "Inspect the source code, contribute improvements and participate in the project's development.",
    note: "Open-source availability does not constitute a security audit or guarantee.",
  },
  {
    title: "No approval process",
    body: "Donation page creation does not require prior approval by a financial institution.",
    note: null,
  },
  {
    title: "Multiple Bitcoin payment methods",
    body: "Support for Lightning Address, BOLT 12 offers, Silent Payments and BIP47 payment codes.",
    note: "Wallet compatibility and privacy characteristics vary by method.",
  },
  {
    title: "No payment monitoring",
    body: "Bitcoin Donation Page publishes payment information. It does not process, track or confirm donations.",
    note: null,
  },
  {
    title: "Bitcoin only",
    body: "The project deliberately focuses on Bitcoin and its open payment ecosystem.",
    note: null,
  },
  {
    title: "Optional recipient verification",
    body: "Connect a donation page to an existing domain or GitHub account to help donors independently verify its association with an online identity.",
    note: "Verification confirms an association, not trustworthiness, legal identity or the recipient's activities.",
  },
] as const;

export function HomeDifferentiators() {
  return (
    <section id="features" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Everything you need to receive support. Nothing unnecessary.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Create a free Bitcoin donation page. Receive support directly, without financial intermediaries.
        </p>
      </div>

      <ul className="grid gap-4">
        {differentiators.map(({ title, body, note }) => (
          <li key={title} className="grid gap-2 rounded-xl border border-border/80 p-5">
            <h3 className="text-base font-medium">{title}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            {note ? <p className="text-sm leading-6 text-muted-foreground/90">{note}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}