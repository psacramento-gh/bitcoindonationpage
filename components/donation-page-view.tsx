import { HallmarkMark } from "@/components/hallmark-mark";
import { LightningWalletButton } from "@/components/lightning-wallet-button";
import { PaymentIdentifierCard } from "@/components/payment-identifier-card";
import { PRIVACY_DISCLAIMER } from "@/lib/constants";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import type { PageContent } from "@/lib/types";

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
  const alternatives = [
    page.bolt12Offer
      ? { method: PAYMENT_METHODS.bolt12, value: page.bolt12Offer }
      : null,
    page.silentPaymentAddress
      ? { method: PAYMENT_METHODS.silent, value: page.silentPaymentAddress }
      : null,
    page.bip47PaymentCode
      ? { method: PAYMENT_METHODS.bip47, value: page.bip47PaymentCode }
      : null,
  ].filter((item): item is { method: (typeof PAYMENT_METHODS)["bolt12"]; value: string } =>
    Boolean(item)
  );

  return (
    <article className="grid gap-8">
      <header className="grid gap-4">
        <HallmarkMark identity={hallmarkIdentity} size={32} />
        <div className="grid gap-3">
          <TitleTag className="text-3xl font-medium tracking-tight">{page.title}</TitleTag>
          <p className="whitespace-pre-wrap text-muted-foreground">{page.intro}</p>
          {page.externalUrl && page.externalLinkLabel ? (
            <a
              href={page.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {page.externalLinkLabel}
            </a>
          ) : null}
        </div>
      </header>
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
              />
            ))}
          </div>
        </section>
      ) : null}
      <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
    </article>
  );
}
