import {
  PAYMENT_INFO_DISCLAIMER,
  PLATFORM_PAYMENT_DISCLAIMER,
  PRIVACY_DISCLAIMER,
} from "@/lib/constants";
import { formatLifecycleDate } from "@/lib/page-lifecycle";

export function DonationPageDisclaimer({
  paymentDetailsConfirmedAt,
  showConfirmationDate = true,
  headingLevel = 2,
}: {
  paymentDetailsConfirmedAt?: Date | null;
  /**
   * When false, omit the confirmation-date line (create Preview before first
   * publish, when no confirmation date exists yet).
   */
  showConfirmationDate?: boolean;
  /** Match the page’s heading outline; `"none"` renders styled paragraphs. */
  headingLevel?: 2 | 3 | "none";
}) {
  const HeadingTag =
    headingLevel === 2 ? "h2" : headingLevel === 3 ? "h3" : "p";
  const confirmedAt = paymentDetailsConfirmedAt ?? null;
  const confirmedLabel =
    confirmedAt && !Number.isNaN(confirmedAt.getTime())
      ? formatLifecycleDate(confirmedAt)
      : null;

  return (
    <aside
      className="grid gap-5 rounded-lg bg-muted/70 p-5 md:grid-cols-2 md:gap-0"
      aria-label="Payment and privacy notes"
    >
      <section
        className="grid gap-2 md:pr-5"
        aria-labelledby="before-you-pay-heading"
      >
        <HeadingTag
          id="before-you-pay-heading"
          className="text-xs font-semibold text-foreground"
        >
          Before you pay
        </HeadingTag>
        {showConfirmationDate ? (
          confirmedLabel && confirmedAt ? (
            <p className="text-xs text-muted-foreground">
              Payment details last confirmed by the creator:{" "}
              <time
                dateTime={confirmedAt.toISOString()}
                className="font-medium text-foreground"
              >
                {confirmedLabel}
              </time>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              The creator has not recorded a payment-details confirmation date
              for this page.
            </p>
          )
        ) : null}
        <p className="text-xs text-muted-foreground">{PAYMENT_INFO_DISCLAIMER}</p>
      </section>

      <section
        className="grid gap-2 border-t border-border/80 pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-5"
        aria-labelledby="privacy-considerations-heading"
      >
        <HeadingTag
          id="privacy-considerations-heading"
          className="text-xs font-semibold text-foreground"
        >
          Privacy considerations
        </HeadingTag>
        <p className="text-xs text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
        <p className="text-xs text-muted-foreground">
          {PLATFORM_PAYMENT_DISCLAIMER}
        </p>
      </section>
    </aside>
  );
}
