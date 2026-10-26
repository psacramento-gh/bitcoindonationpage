import { APP_NAME } from "@/lib/constants";

const points = [
  "We don't hold your funds.",
  "We don't take a percentage of donations.",
  "We don't track your donations.",
  "We don't require personal-data registration.",
] as const;

export function HomeDirectWallet() {
  return (
    <section className="grid gap-8 scroll-mt-8 rounded-2xl bg-muted/50 px-5 py-8 sm:px-8">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Your money never passes through {APP_NAME}
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          {APP_NAME} is a presentation layer for your payment information — not a payment processor.
        </p>
      </div>

      <figure className="grid gap-4" aria-label="Direct wallet payment flow">
        <div className="mx-auto grid w-full max-w-lg gap-3 text-center">
          <div className="relative rounded-xl bg-background/70 px-4 py-3">
            {/* Single SVG stroke: CSS border-dashed + radius often paints as a double edge. */}
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full overflow-visible text-border"
              fill="none"
            >
              <rect
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 4"
                vectorEffect="non-scaling-stroke"
                style={{
                  x: 0.5,
                  y: 0.5,
                  width: "calc(100% - 1px)",
                  height: "calc(100% - 1px)",
                  rx: "var(--radius-xl)",
                  ry: "var(--radius-xl)",
                }}
              />
            </svg>
            <p className="text-sm font-medium text-foreground">{APP_NAME}</p>
            <p className="text-xs text-muted-foreground">presents payment info</p>
          </div>
          <div className="flex justify-center text-muted-foreground" aria-hidden="true">
            ↓
          </div>
          <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-xl border border-border bg-background px-4 py-4 text-sm font-medium">
              Supporter&apos;s wallet
            </div>
            <div className="hidden text-muted-foreground sm:flex sm:items-center" aria-hidden="true">
              <svg viewBox="0 0 48 12" className="h-3 w-12" aria-hidden>
                <path
                  fill="currentColor"
                  d="M1 5h36.5V2.75L46 6l-8.5 3.25V7H1z"
                />
              </svg>
            </div>
            <div className="text-center text-muted-foreground sm:hidden" aria-hidden="true">
              ↓ payment goes directly
            </div>
            <div className="rounded-xl border border-border bg-background px-4 py-4 text-sm font-medium">
              Your wallet
            </div>
          </div>
        </div>
        <figcaption className="sr-only">
          {APP_NAME} presents payment information. Payments go from the supporter&apos;s wallet directly to
          your wallet.
        </figcaption>
      </figure>

      <ul className="grid gap-2 sm:grid-cols-2">
        {points.map((point) => (
          <li key={point} className="text-sm text-foreground">
            {point}
          </li>
        ))}
      </ul>

      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
        Privacy-conscious payment methods can reduce information exposure compared with repeatedly publishing
        the same Bitcoin address, but they do not make Bitcoin payments anonymous.
      </p>
    </section>
  );
}
