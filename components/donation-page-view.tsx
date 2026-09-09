import { HallmarkMark } from "@/components/hallmark-mark";
import { PaymentIdentifierCard } from "@/components/payment-identifier-card";
import { PRIVACY_DISCLAIMER } from "@/lib/constants";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import type { PageContent } from "@/lib/types";

export function DonationPageView({
  page,
  hallmarkIdentity,
  demo = false,
  embedded = false,
}: {
  page: PageContent;
  hallmarkIdentity: string;
  demo?: boolean;
  embedded?: boolean;
}) {
  const Title = embedded ? "h3" : "h1";
  const SectionTitle = embedded ? "h4" : "h2";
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
          <Title className="text-3xl font-medium tracking-tight break-words">{page.title}</Title>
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
        <SectionTitle id="lightning-heading" className="text-xl font-medium">
          Donate with Lightning
        </SectionTitle>
        <PaymentIdentifierCard
          method={PAYMENT_METHODS.lightning}
          value={page.lightningAddress}
          heading="Lightning Address"
          demo={demo}
        />
      </section>
      {alternatives.length > 0 ? (
        <section className="grid gap-4" aria-labelledby="alt-heading">
          <SectionTitle id="alt-heading" className="text-xl font-medium">
            Alternative payment methods
          </SectionTitle>
          <div className="grid gap-4">
            {alternatives.map((item) => (
              <PaymentIdentifierCard
                key={item.method.id}
                method={item.method}
                value={item.value}
                demo={demo}
              />
            ))}
          </div>
        </section>
      ) : null}
      <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
    </article>
  );
}
