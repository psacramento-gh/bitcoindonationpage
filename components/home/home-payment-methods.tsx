"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { APP_NAME } from "@/lib/constants";
import { ChevronDownIcon } from "lucide-react";

const methods = [
  {
    name: "Lightning Address",
    summary: "Receive Lightning payments through an easy-to-share, reusable address.",
    note: "Privacy and custody properties depend on the wallet provider and implementation.",
    href: "https://lightningaddress.com/",
    details:
      "Lightning payments are typically faster and may involve lower fees for smaller amounts than on-chain Bitcoin. Your Lightning provider still sees activity according to its own policies.",
  },
  {
    name: "BOLT 12 offers",
    summary: "Receive Lightning payments using reusable offers with enhanced privacy capabilities, depending on implementation and wallet support.",
    note: "Wallet support for BOLT 12 is still rolling out across the ecosystem.",
    href: "https://bolt12.org/",
    details:
      "Offers can support more flexible payment flows than a static Lightning invoice. Privacy benefits depend on how your wallet implements the protocol.",
  },
  {
    name: "Silent Payments",
    summary:
      "Receive on-chain Bitcoin donations through a reusable payment identifier that helps avoid traditional Bitcoin address reuse.",
    note: "Compatible wallets are required.",
    href: "https://silentpayments.xyz/",
    details:
      "On-chain payments are recorded on the public Bitcoin ledger. Silent Payments reduce certain linkability from address reuse, but do not make transactions private.",
  },
  {
    name: "BIP47 payment codes",
    summary:
      "Receive on-chain Bitcoin payments through reusable payment codes that allow compatible wallets to derive distinct receiving addresses.",
    note: "Privacy properties depend on protocol usage and wallet implementation.",
    href: "https://www.learnbitcoin.com/glossary/bip-47-payment-codes",
    details:
      "Donors using a compatible wallet can pay without publishing a single long-lived address on your page.",
  },
] as const;

export function HomePaymentMethods() {
  return (
    <section id="payment-methods" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Different ways to receive Bitcoin. More control over your privacy.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Choose the Bitcoin payment methods that best fit your needs, wallet capabilities and privacy preferences.
        </p>
      </div>
      <ul className="grid gap-3">
        {methods.map(({ name, summary, note, href, details }) => (
          <li key={name} className="rounded-xl border border-border/80">
            <Collapsible.Root defaultOpen={false}>
              <div className="grid gap-2 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-medium">{name}</h3>
                  <Collapsible.Trigger className="flex size-8 shrink-0 items-center justify-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
                    />
                    <span className="sr-only">More about {name}</span>
                  </Collapsible.Trigger>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">{summary}</p>
                <p className="text-sm leading-6 text-muted-foreground">{note}</p>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Learn more →
                </a>
              </div>
              <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden border-t border-border/80 px-5 transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
                <p className="py-4 text-sm leading-6 text-muted-foreground">{details}</p>
              </Collapsible.Panel>
            </Collapsible.Root>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-6 text-muted-foreground text-pretty">
        {APP_NAME} intentionally does not support publishing a traditional reusable Bitcoin address. Repeatedly sharing
        the same address can make past payments easier to link on the public ledger.
      </p>
    </section>
  );
}