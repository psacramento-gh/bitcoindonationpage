const properties = [
  {
    property: "Permissionless network",
    benefit:
      "Participation does not require approval from a central authority at the protocol level.",
  },
  {
    property: "Global accessibility",
    benefit: "Receive payments from supporters in different parts of the world.",
  },
  {
    property: "Self-custody",
    benefit: "Retain direct control over funds when using a self-custodial wallet.",
  },
  {
    property: "Open protocols",
    benefit: "Reduce dependence on proprietary payment infrastructure.",
  },
  {
    property: "Censorship resistance",
    benefit: "Reduce dependence on centralized intermediaries that can restrict payments.",
  },
  {
    property: "Privacy-enhancing payment methods",
    benefit: "Use payment methods that can reduce certain forms of transaction linkability.",
  },
] as const;

const resources = [
  { label: "Bitcoin.org — Getting started", href: "https://bitcoin.org/en/getting-started" },
  { label: "Bitcoin Design Community", href: "https://bitcoin.design/" },
  {
    label: "Human Rights Foundation — Bitcoin",
    href: "https://hrf.org/program/bitcoin-development-fund/",
  },
] as const;

export function HomeWhyBitcoin() {
  return (
    <section id="why-bitcoin" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          An alternative way to receive financial support.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Bitcoin is an open, global payment network that enables people to send and receive value without relying
          exclusively on traditional financial institutions. Its properties can make it particularly useful for
          individuals and organizations seeking greater financial independence.
        </p>
      </div>

      <ul className="grid gap-3">
        {properties.map(({ property, benefit }) => (
          <li key={property} className="grid gap-1 rounded-xl border border-border/80 p-4 sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-4">
            <h3 className="text-sm font-medium text-foreground">{property}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{benefit}</p>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-6 text-muted-foreground text-pretty">
        Internet access, wallet availability, applicable laws and third-party services still matter. Bitcoin is a
        practical tool for receiving support, not a universal solution or an investment product.
      </p>

      <div className="grid gap-2">
        <p className="text-sm font-medium text-foreground">Learn more from independent resources</p>
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {resources.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {label} →
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}