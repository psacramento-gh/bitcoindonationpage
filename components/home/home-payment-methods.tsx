const methods = [
  {
    name: "Lightning Address",
    body: "A simple human-readable way to receive Lightning payments.",
    href: "https://lightningaddress.com/",
  },
  {
    name: "BOLT12",
    body: "Reusable Lightning offers designed for more flexible and private payment flows.",
    href: "https://bolt12.org/",
  },
  {
    name: "Silent Payments",
    body: "Receive on-chain payments without publishing a reusable Bitcoin address.",
    href: "https://silentpayments.xyz/",
  },
  {
    name: "BIP47",
    body: "Reusable payment codes that let wallets generate unique payment addresses.",
    href: "https://www.learnbitcoin.com/glossary/bip-47-payment-codes",
  },
] as const;

export function HomePaymentMethods() {
  return (
    <section id="payment-methods" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Modern Bitcoin payment methods, in one place
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Choose the methods supported by your wallets. Your supporters choose the one that works for them.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {methods.map(({ name, body, href }) => (
          <li key={name} className="grid gap-2 rounded-xl border border-border/80 p-5">
            <h3 className="text-base font-medium">{name}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Learn more →
            </a>
          </li>
        ))}
      </ul>
      <div className="grid gap-2">
        <p className="text-sm font-semibold text-foreground">
          Why there&apos;s no regular Bitcoin address.
        </p>
        <p className="text-sm leading-6 text-muted-foreground text-pretty">
          Publishing a regular Bitcoin address isn&apos;t safe for your privacy, because anyone can
          look it up and see every payment it has ever received, permanently. None of the methods
          above have that problem: they don&apos;t leave a public record of your past donations.
        </p>
      </div>
    </section>
  );
}
