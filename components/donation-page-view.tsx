import { ArrowUpRight, FlagIcon } from "lucide-react";
import { DonationPageDisclaimer } from "@/components/donation-page-disclaimer";
import { ExternalLinkSiteIcon } from "@/components/external-link-site-icon";
import { LightningWalletButton } from "@/components/lightning-wallet-button";
import { LinkVerificationBadge } from "@/components/link-verification-badge";
import { PaymentIdentifierCard } from "@/components/payment-identifier-card";
import { PlatformPromoCallout } from "@/components/platform-promo-callout";
import { SharePageButton } from "@/components/share-page-button";
import { formatBip353Display } from "@/lib/bip353";
import { PAYMENT_INFO_DISCLAIMER, PRIVACY_DISCLAIMER } from "@/lib/constants";
import type { EmbedVisibility } from "@/lib/embed/visibility";
import {
  completedLinks,
  linkDomainLabel,
  linkSiteFromUrl,
  linkUrlLabel,
} from "@/lib/external-links";
import { findVerificationForUrl } from "@/lib/link-verification/match";
import type { LinkVerificationView } from "@/lib/link-verification/types";
import { paymentConfirmationDisclaimer } from "@/lib/page-lifecycle";
import { PAYMENT_METHODS, type PaymentMethodCopy } from "@/lib/payment-methods";
import {
  DEFAULT_ACCENT_COLOR,
  normalizeAccentColor,
} from "@/lib/accent-colors";
import type { PageContent } from "@/lib/types";

type DonationPageViewPage = PageContent & {
  paymentDetailsConfirmedAt?: Date | null;
};

type PaymentMethodEntry = {
  method: PaymentMethodCopy;
  value: string;
  rawOffer?: string;
  dualMode?: "bolt12" | "bip47";
  actions?: React.ReactNode;
};

export function DonationPageView({
  page,
  headingLevel = 1,
  variant = "page",
  visibility,
  viewFullPageUrl,
  sharePageUrl,
  reportPageHref,
  showPaymentConfirmationDisclaimer = true,
  linkVerifications = [],
}: {
  page: DonationPageViewPage;
  headingLevel?: 1 | 2 | "none";
  variant?: "page" | "embed";
  visibility?: EmbedVisibility;
  viewFullPageUrl?: string;
  /** Canonical public page URL; shown only on full pages (not embeds). */
  sharePageUrl?: string;
  /** Relative href to the report form for this page; omitted on embeds and previews. */
  reportPageHref?: string;
  /**
   * When false, omit the confirmation-date line. Used for create Preview before
   * first publish, when no confirmation date exists yet but publishing will set one.
   */
  showPaymentConfirmationDisclaimer?: boolean;
  /**
   * Server-verified link states. Shown on full pages (and the homepage sample).
   * Real embeds omit this so badges stay off third-party hosts.
   */
  linkVerifications?: LinkVerificationView[];
}) {
  const embed = variant === "embed";
  const show = embed
    ? (visibility ?? {
        title: true,
        description: true,
        links: true,
        viewFullPage: false,
      })
    : {
        title: true,
        description: true,
        links: true,
        viewFullPage: false,
      };
  const TitleTag = headingLevel === 1 ? "h1" : headingLevel === 2 ? "h2" : "p";
  const SectionTag = headingLevel === 1 ? "h2" : headingLevel === 2 ? "h3" : "p";
  const links = show.links ? completedLinks(page.links) : [];
  const showHeader =
    (show.title && page.title.trim()) || (show.description && page.intro.trim());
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
    if (page.bip47Paynym) {
      methods.push({
        method: PAYMENT_METHODS.bip47,
        value: page.bip47Paynym,
        rawOffer: page.bip47PaymentCode,
        dualMode: "bip47",
      });
    } else {
      methods.push({
        method: PAYMENT_METHODS.bip47,
        value: page.bip47PaymentCode,
        dualMode: "bip47",
      });
    }
  }

  const disclaimerHeadingLevel: 2 | 3 | "none" =
    headingLevel === 1 ? 2 : headingLevel === 2 ? 3 : "none";
  const accentColor = normalizeAccentColor(page.accentColor);
  const accentAttribute =
    accentColor === DEFAULT_ACCENT_COLOR ? undefined : accentColor;

  return (
    <article
      data-accent={accentAttribute}
      className={embed ? "@container grid gap-4" : "grid gap-6"}
    >
      {showHeader ? (
        <header className={embed ? "grid gap-3" : "grid gap-4"}>
          {show.title || show.description ? (
            <div className="grid gap-3">
              {show.title && page.title.trim() ? (
                <TitleTag className={embed ? "text-xl font-medium tracking-tight" : "text-3xl font-medium tracking-tight"}>
                  {page.title}
                </TitleTag>
              ) : null}
              {show.description && page.intro.trim() ? (
                <p className="whitespace-pre-wrap text-muted-foreground">{page.intro}</p>
              ) : null}
            </div>
          ) : null}
        </header>
      ) : null}
      {links.length > 0 ? (
        embed ? (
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
                    <div className="flex items-start gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-muted/60">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 text-muted-foreground"
                        aria-hidden
                        tabIndex={-1}
                      >
                        <ExternalLinkSiteIcon site={site} />
                      </a>
                      <div className="grid min-w-0 flex-1 gap-0.5">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-sm font-medium hover:underline"
                        >
                          {link.label}
                        </a>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-xs text-muted-foreground hover:underline"
                        >
                          {domain}
                        </a>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <section
            className="grid gap-3"
            aria-labelledby="websites-profiles-heading"
          >
            <SectionTag
              id="websites-profiles-heading"
              className="text-xl font-medium"
            >
              Websites & profiles
            </SectionTag>
            <ul className="flex min-w-0 flex-wrap items-center gap-y-2">
              {links.map((link) => {
                const site = linkSiteFromUrl(link.url);
                const display = linkUrlLabel(link.url);
                const verification = findVerificationForUrl(
                  linkVerifications,
                  link.url
                );
                return (
                  <li
                    key={`${link.label}-${link.url}`}
                    className="flex min-w-0 items-center after:mx-3 after:h-4 after:w-px after:shrink-0 after:bg-border after:content-[''] last:after:hidden"
                  >
                    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-foreground"
                      >
                        <ExternalLinkSiteIcon
                          site={site}
                          className="size-4 shrink-0"
                        />
                        <span className="min-w-0 truncate">{display}</span>
                      </a>
                      {verification?.status === "verified" ? (
                        <LinkVerificationBadge verification={verification} />
                      ) : null}
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 transition-colors hover:text-foreground"
                        aria-hidden
                        tabIndex={-1}
                      >
                        <ArrowUpRight className="size-3.5 opacity-70" />
                      </a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )
      ) : null}
      {methods.length > 0 ? (
        <section
          className="grid gap-4"
          aria-label={embed ? "Payment methods" : undefined}
          aria-labelledby={embed ? undefined : "donate-heading"}
        >
          {embed ? null : (
            <SectionTag id="donate-heading" className="text-xl font-medium">
              Payment methods
            </SectionTag>
          )}
          <div className="grid gap-4">
            {methods.map((item) => (
              <PaymentIdentifierCard
                key={item.method.id}
                method={item.method}
                value={item.value}
                rawOffer={item.rawOffer}
                dualMode={item.dualMode}
                heading={item.method.name}
                actions={item.actions}
                compact={embed}
                showPaymentMethodDetails={page.showPaymentMethodDetails !== false}
              />
            ))}
          </div>
        </section>
      ) : null}
      {embed && show.viewFullPage && viewFullPageUrl ? (
        <p>
          <a
            href={viewFullPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            View full donation page
          </a>
        </p>
      ) : null}
      {embed ? (
        <>
          <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
          <p className="text-xs text-muted-foreground">{PAYMENT_INFO_DISCLAIMER}</p>
          {showPaymentConfirmationDisclaimer ? (
            <p className="text-xs text-muted-foreground">
              {paymentConfirmationDisclaimer(page.paymentDetailsConfirmedAt)}
            </p>
          ) : null}
        </>
      ) : (
        <DonationPageDisclaimer
          paymentDetailsConfirmedAt={page.paymentDetailsConfirmedAt}
          showConfirmationDate={showPaymentConfirmationDisclaimer}
          headingLevel={disclaimerHeadingLevel}
        />
      )}
      {!embed && (sharePageUrl || reportPageHref) ? (
        <>
          <PlatformPromoCallout />
          <div className="flex flex-wrap items-center justify-between gap-3">
            {reportPageHref ? (
              <a
                href={reportPageHref}
                className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <FlagIcon className="size-3.5" aria-hidden="true" />
                Report this page
              </a>
            ) : (
              <span />
            )}
            {sharePageUrl ? (
              <SharePageButton
                url={sharePageUrl}
                title={page.title.trim() || undefined}
              />
            ) : null}
          </div>
        </>
      ) : null}
    </article>
  );
}
