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

type AlternativeMethod = {
  method: PaymentMethodCopy;
  value: string;
  qrValue?: string;
  technicalValue?: string;
  technicalLabel?: string;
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
  const alternatives: AlternativeMethod[] = [];
  if (page.bolt12Offer) {
    if (page.bolt12Bip353Address) {
      alternatives.push({
        method: PAYMENT_METHODS.bolt12,
        value: formatBip353Display(page.bolt12Bip353Address),
        qrValue: page.bolt12Offer,
        technicalValue: page.bolt12Offer,
        technicalLabel: "BOLT12 offer",
      });
    } else {
      alternatives.push({
        method: PAYMENT_METHODS.bolt12,
        value: page.bolt12Offer,
      });
    }
  }
  if (page.silentPaymentAddress) {
    alternatives.push({
      method: PAYMENT_METHODS.silent,
      value: page.silentPaymentAddress,
    });
  }
  if (page.bip47PaymentCode) {
    alternatives.push({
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
      <section className="grid gap-4" aria-labelledby="lightning-heading">
        <SectionTag id="lightning-heading" className="text-xl font-medium">
          Donate with Lightning
        </SectionTag>
        <PaymentIdentifierCard
          method={PAYMENT_METHODS.lightning}
          value={page.lightningAddress}
          heading="Lightning Address"
          actions={<LightningWalletButton lightningAddress={page.lightningAddress} />}
        />
      </section>
      {alternatives.length > 0 ? (
        <section className="grid gap-4" aria-labelledby="alt-heading">
          <SectionTag id="alt-heading" className="text-xl font-medium">
            Alternative payment methods
          </SectionTag>
          <div className="grid gap-4">
            {alternatives.map((item) => (
              <PaymentIdentifierCard
                key={item.method.id}
                method={item.method}
                value={item.value}
                qrValue={item.qrValue}
                technicalValue={item.technicalValue}
                technicalLabel={item.technicalLabel}
              />
            ))}
          </div>
        </section>
      ) : null}
      <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
    </article>
  );
}
