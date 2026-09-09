import Link from "next/link";
import {
  BitcoinIcon,
  EyeOffIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
  UserRoundXIcon,
  WalletIcon,
} from "lucide-react";
import { CtaLink } from "@/components/cta-link";
import { APP_NAME } from "@/lib/constants";
import { DonationPageView } from "@/components/donation-page-view";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PageContent } from "@/lib/types";

const examplePage: PageContent = {
  slug: "support-the-project",
  title: "Support Bitcoin Donation Page",
  intro: "A simple way to receive Bitcoin, built with privacy in mind. Your support helps keep this project growing.",
  lightningAddress: "developer@example.com",
  externalUrl: null,
  externalLinkLabel: null,
  bolt12Offer: null,
  silentPaymentAddress: null,
  bip47PaymentCode: null,
};

const features = [
  { text: "No account required", icon: UserRoundXIcon },
  { text: "Bitcoin only", icon: BitcoinIcon },
  { text: "We never hold your funds", icon: ShieldCheckIcon },
  { text: "Payments go directly to your wallet", icon: WalletIcon },
  { text: "No donation tracking", icon: EyeOffIcon },
  { text: "Edit your page with your Edit Key", icon: KeyRoundIcon },
];

export default function HomePage() {
  return (
    <div className="grid gap-12">
      <section className="grid gap-6">
        <p className="text-sm font-medium text-primary">Bitcoin only · No account · No custody</p>
        <h1 className="text-4xl font-medium tracking-tight text-balance">
          Receive Bitcoin donations privately
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground text-pretty">
          Create a simple donation page with Lightning and privacy-conscious Bitcoin payment methods. No account. No custody. Payments go directly to your wallet.
        </p>
        <div className="flex flex-wrap gap-3">
          <CtaLink href="/create">Create donation page</CtaLink>
          <a href="#example" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}>View example</a>
        </div>
        <p className="text-sm text-muted-foreground">Already have a page? <Link href="/visit" className="text-foreground underline underline-offset-4">Edit your page</Link></p>
      </section>
      <section id="example" aria-labelledby="example-heading" className="grid scroll-mt-8 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="example-heading" className="text-xl font-medium">Your page could look like this</h2>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">Example · Developer page</span>
        </div>
        <p className="text-sm text-muted-foreground">A preview with placeholder details. This example does not accept donations.</p>
        <div className="rounded-2xl border bg-muted/20 p-4 sm:p-6">
          <DonationPageView page={examplePage} hallmarkIdentity="bitcoin-donation-page-example" demo embedded />
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-xl font-medium">How it works</h2>
        <ol className="grid gap-4 text-sm sm:grid-cols-3">
          {[
            ["Create your page", "Add a title, a short introduction, and your wallet's Lightning Address."],
            ["Save your Edit Key", "Keep the key somewhere safe. It is how you manage your page."],
            ["Share one link", "Donors choose how much to send, directly to your wallet."],
          ].map(([title, description], index) => <li key={title} className="grid content-start gap-2"><span className="text-xs font-medium text-primary">0{index + 1}</span><h3 className="font-medium">{title}</h3><p className="text-muted-foreground">{description}</p></li>)}
        </ol>
      </section>
      <section className="grid gap-4" aria-label="Built for privacy">
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          {features.map(({ text, icon: Icon }) => (
            <li key={text} className="flex items-center gap-3 rounded-xl bg-muted/60 px-4 py-3">
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3 text-sm text-muted-foreground">
        <h2 className="text-foreground font-medium">Payment methods</h2>
        <p>
          {APP_NAME} uses a Lightning Address, with optional BOLT 12, Silent Payments, and BIP47. Traditional reusable Bitcoin addresses are not supported.
        </p>
      </section>
    </div>
  );
}
