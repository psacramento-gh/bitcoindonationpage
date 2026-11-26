import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { APP_NAME } from "@/lib/constants";

const steps = [
  {
    step: "1",
    title: "Add your Bitcoin payment details",
    body: "Choose the payment methods supported by your Bitcoin wallet and add the corresponding payment information.",
  },
  {
    step: "2",
    title: "Create your donation page",
    body: "Customize the information you want to share and publish your donation page. No conventional user account or mandatory personal information is required. Save your Edit Key — it is required to manage the page later and cannot be recovered if lost.",
  },
  {
    step: "3",
    title: "Share your page",
    body: "Share your donation page with supporters, communities or organizations. Donations are sent directly to your configured Bitcoin payment destinations.",
  },
] as const;

export function HomeHowItWorks() {
  return (
    <section id="how-it-works" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Start receiving support in three simple steps.
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          A compatible Bitcoin wallet or payment destination is required. {APP_NAME} does not create wallets or process
          payments.
        </p>
      </div>
      <ol className="grid gap-4">
        {steps.map(({ step, title, body }) => (
          <li key={step} className="grid gap-3 rounded-xl border border-border/80 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {step}
              </span>
              <h3 className="text-lg font-medium">{title}</h3>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <CtaLink href="/create">Create your donation page</CtaLink>
        <Link href="/visit" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Already have an Edit Key? Manage your page →
        </Link>
      </div>
    </section>
  );
}