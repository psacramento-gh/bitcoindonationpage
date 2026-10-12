const methods = [
  {
    name: "Lightning Address",
    body: "A simple human-readable way to receive Lightning payments.",
  },
  {
    name: "BOLT12",
    body: "Reusable Lightning offers designed for more flexible and private payment flows.",
  },
  {
    name: "Silent Payments",
    body: "Receive on-chain payments without publishing a reusable Bitcoin address.",
  },
  {
    name: "BIP47",
    body: "Reusable payment codes that let wallets generate unique payment addresses.",
  },
] as const;

export function HomePaymentMethods() {
  return (
    <section id="payment-methods" className="grid gap-6 scroll-mt-8">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Modern Bitcoin payment methods, in one place
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Choose the methods supported by your wallets. Your supporters choose the one that works for them.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {methods.map(({ name, body }) => (
          <li key={name} className="grid gap-2 rounded-xl border border-border/80 p-5">
            <h3 className="text-base font-medium">{name}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{body}</p>
          </li>
        ))}
      </ul>
      <p className="text-sm font-medium text-foreground">
        Bitcoin Donation Page deliberately does not support traditional reusable Bitcoin addresses.
      </p>
    </section>
  );
}
