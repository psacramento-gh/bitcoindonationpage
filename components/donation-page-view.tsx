import { ExternalLinkSiteIcon } from "@/components/external-link-site-icon";
import { HallmarkMark } from "@/components/hallmark-mark";
import { LightningWalletButton } from "@/components/lightning-wallet-button";
import { PaymentIdentifierCard } from "@/components/payment-identifier-card";
import { formatBip353Display } from "@/lib/bip353";
import { PRIVACY_DISCLAIMER } from "@/lib/constants";
import {
  completedLinks,
  linkDomainLabel,
  linkSiteFromUrl,
} from "@/lib/external-links";
import { PAYMENT_METHODS, type PaymentMethodCopy } from "@/lib/payment-methods";
import type { PageContent } from "@/lib/types";

type PaymentMethodEntry = {
  method: PaymentMethodCopy;
  value: string;
  rawOffer?: string;
  actions?: React.ReactNode;
};

export function DonationPageView({
  page,
  hallmarkIdentity,
  headingLevel = 1,
}: {
  page: PageContent;
  hallmarkIdentity: string;
  headingLevel?: 1 | 2;
}) {
  const TitleTag = headingLevel === 1 ? "h1" : "h2";
  const SectionTag = headingLevel === 1 ? "h2" : "h3";
  const links = completedLinks(page.links);
  const methods: PaymentMethodEntry[] = [];

  if (page.lightningAddress.trim()) {
    methods.push({
      method: PAYMENT_METHODS.lightning,
      value: page.lightningAddress,
      actions: <LightningWalletButton lightningAddress={page.lightningAddress} />,
    });
  }
  if (page.bolt12Offer) {
    if (page.bolt12Bip353Address) {
      methods.push({
        method: PAYMENT_METHODS.bolt12,
        value: formatBip353Display(page.bolt12Bip353Address),
        rawOffer: page.bolt12Offer,
      });
    } else {
      methods.push({
        method: PAYMENT_METHODS.bolt12,
        value: page.bolt12Offer,
      });
    }
  }
  if (page.silentPaymentAddress) {
    methods.push({
      method: PAYMENT_METHODS.silent,
      value: page.silentPaymentAddress,
    });
  }
  if (page.bip47PaymentCode) {
    methods.push({
      method: PAYMENT_METHODS.bip47,
      value: page.bip47PaymentCode,
    });
  }

  return (
    <article className="grid gap-8">
      <header className="grid gap-4">
        <HallmarkMark identity={hallmarkIdentity} size={32} />
        <div className="grid gap-3">
          <TitleTag className="text-3xl font-medium tracking-tight">{page.title}</TitleTag>
          <p className="whitespace-pre-wrap text-muted-foreground">{page.intro}</p>
        </div>
      </header>
      {links.length > 0 ? (
        <section className="grid gap-3" aria-labelledby="elsewhere-heading">
          <SectionTag id="elsewhere-heading" className="text-xl font-medium">
            Find me elsewhere
          </SectionTag>
          <ul className="grid gap-2">
            {links.map((link) => {
              const site = linkSiteFromUrl(link.url);
              const domain = linkDomainLabel(link.url);
              return (
                <li key={`${link.label}-${link.url}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-muted/60"
                  >
                    <span className="mt-0.5 text-muted-foreground">
                      <ExternalLinkSiteIcon site={site} />
                    </span>
                    <span className="grid min-w-0 gap-0.5">
                      <span className="truncate text-sm font-medium">{link.label}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {domain}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {methods.length > 0 ? (
        <section className="grid gap-4" aria-labelledby="donate-heading">
          <SectionTag id="donate-heading" className="text-xl font-medium">
            Payment methods
          </SectionTag>
          <div className="grid gap-4">
            {methods.map((item) => (
              <PaymentIdentifierCard
                key={item.method.id}
                method={item.method}
                value={item.value}
                rawOffer={item.rawOffer}
                heading={item.method.name}
                actions={item.actions}
              />
            ))}
          </div>
        </section>
      ) : null}
      <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
    </article>
  );
}
