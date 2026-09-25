import {
  BitcoinIcon,
  EyeOffIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
  UserRoundXIcon,
  WalletIcon,
} from "lucide-react";
import { Suspense } from "react";
import { CtaLink } from "@/components/cta-link";
import { ExampleDonationPage } from "@/components/example-donation-page";
import { HomeFaq } from "@/components/home-faq";
import { DonationPageSkeleton } from "@/components/route-loading";
import { APP_NAME } from "@/lib/constants";

const features = [
  { text: "No account required", icon: UserRoundXIcon },
  { text: "Bitcoin only", icon: BitcoinIcon },
  { text: "We never hold your funds", icon: ShieldCheckIcon },
  { text: "Payments go directly to your wallet", icon: WalletIcon },
  { text: "No donation tracking", icon: EyeOffIcon },
  { text: "Edit your page with your Edit Key", icon: KeyRoundIcon },
];

export const dynamic = "force-dynamic";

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
          <CtaLink href="/visit" variant="outline">
            Edit an existing page
          </CtaLink>
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">How it works</h2>
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          {features.map(({ text, icon: Icon }) => (
            <li key={text} className="flex items-center gap-3 rounded-xl bg-muted/60 px-4 py-3">
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </section>
      <Suspense fallback={<DonationPageSkeleton />}>
        <ExampleDonationPage />
      </Suspense>
      <HomeFaq />
      <section className="grid gap-3 text-sm text-muted-foreground">
        <h2 className="text-foreground font-medium">Payment methods</h2>
        <p>
          {APP_NAME} supports Lightning Address, BOLT 12, Silent Payments, and BIP47. Add any one or more of these methods. Traditional reusable Bitcoin addresses are not supported.
        </p>
      </section>
    </div>
  );
}
