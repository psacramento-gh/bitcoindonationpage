import { Suspense } from "react";
import { CtaLink } from "@/components/cta-link";
import { ExampleDonationPage } from "@/components/example-donation-page";
import { HomeFaq } from "@/components/home-faq";
import { InlineNavLink } from "@/components/nav-link";
import { DonationPageSkeleton } from "@/components/route-loading";
import { Button } from "@/components/ui/button";
import { APP_NAME, GITHUB_REPO_URL, PRIVACY_DISCLAIMER } from "@/lib/constants";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

const STEPS = [
  {
    title: "Make it yours",
    description: "Add a title, introduction and links to your work.",
  },
  {
    title: "Add your payment details",
    description: "Choose one or more supported methods from your wallets.",
  },
  {
    title: "Publish and share",
    description: "Save your Edit Key and share your donation page wherever your audience finds you.",
  },
] as const;

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className="grid gap-12">
      <section className="grid gap-6">
        <p className="text-sm font-medium text-primary">Free and open source</p>
        <h1 className="text-4xl font-medium tracking-tight text-balance">
          Receive Bitcoin donations privately.
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground text-pretty">
          Create one page for people to support your work with Bitcoin. Add your wallet&apos;s payment
          details and share your link. You can create an account without providing an email address
          or personal information. Donations go directly to your wallet.
        </p>
        <div className="flex flex-wrap gap-3">
          <CtaLink href="/create">Create your page</CtaLink>
          <Button nativeButton={false} render={<a href="#example" />} variant="outline" className="h-11 px-4">
            See an example
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Supports Lightning Address, BOLT12, Silent Payments and BIP47.
        </p>
      </section>

      <div id="example" className="scroll-mt-20">
        <Suspense fallback={<DonationPageSkeleton />}>
          <ExampleDonationPage />
        </Suspense>
      </div>

      <section className="grid gap-4">
        <h2 className="text-xl font-medium tracking-tight text-balance">
          Receive support without publishing a static Bitcoin address.
        </h2>
        <p className="text-sm text-muted-foreground">
          Reusing a traditional Bitcoin address can make donations and transaction history easier to
          connect. Choose from Lightning Address, BOLT12, Silent Payments and BIP47, with explanations
          of each method&apos;s strengths and limitations.
        </p>
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          {Object.values(PAYMENT_METHODS).map((method) => (
            <li key={method.id} className="grid gap-2 rounded-xl bg-muted/60 px-4 py-3">
              <p className="font-medium">{method.name}</p>
              <p className="text-muted-foreground">
                <span className="text-foreground">Strengths: </span>
                {method.strengths}
              </p>
              <p className="text-muted-foreground">
                <span className="text-foreground">Limitations: </span>
                {method.limitations}
              </p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{PRIVACY_DISCLAIMER}</p>
      </section>

      <section id="how-it-works" className="scroll-mt-20 grid gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">How it works</h2>
        <ol className="grid gap-3 text-sm">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3 rounded-xl bg-muted/60 px-4 py-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-xs font-medium">
                {index + 1}
              </span>
              <div className="grid gap-1">
                <p className="font-medium">{step.title}</p>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">
          Your Edit Key gives you control of your page. Creating an account does not require an email
          address or personal information.
        </p>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-medium tracking-tight text-balance">
          Free to use. Open source to inspect.
        </h2>
        <p className="text-sm text-muted-foreground">
          No subscription, page fees or platform cut. Every supported payment method is available for
          free.
        </p>
        <p className="text-sm text-muted-foreground">
          The source code is public so you can inspect how the project works and contribute
          improvements.
        </p>
        <p>
          <InlineNavLink href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
            View source on GitHub
          </InlineNavLink>
        </p>
        <ul className="grid gap-3 text-sm">
          <li className="rounded-xl bg-muted/60 px-4 py-3">
            <span className="font-medium">Direct payments: </span>
            <span className="text-muted-foreground">
              {APP_NAME} never holds or processes your donations.
            </span>
          </li>
          <li className="rounded-xl bg-muted/60 px-4 py-3">
            <span className="font-medium">Privacy from the start: </span>
            <span className="text-muted-foreground">
              Create an account without providing your name, email address or phone number.
            </span>
          </li>
        </ul>
        <p className="text-sm text-muted-foreground">Wallet and network fees may still apply.</p>
      </section>

      <HomeFaq />

      <section className="grid gap-4">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Give your supporters one link.
        </h2>
        <p className="text-muted-foreground">Create your free Bitcoin donation page.</p>
        <div>
          <CtaLink href="/create">Create your page</CtaLink>
        </div>
      </section>
    </div>
  );
}
