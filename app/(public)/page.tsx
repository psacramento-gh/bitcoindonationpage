import { Suspense } from "react";
import { ExampleDonationPage } from "@/components/example-donation-page";
import { HomeDirectWallet } from "@/components/home/home-direct-wallet";
import { HomeFinalCta } from "@/components/home/home-final-cta";
import { HomeFree } from "@/components/home/home-free";
import { HomeHero } from "@/components/home/home-hero";
import { HomeHowItWorks } from "@/components/home/home-how-it-works";
import { HomeOpenSource } from "@/components/home/home-open-source";
import { HomePaymentMethods } from "@/components/home/home-payment-methods";
import { HomeProblem } from "@/components/home/home-problem";
import { HomeTrustStrip } from "@/components/home/home-trust-strip";
import { HomeUseCases } from "@/components/home/home-use-cases";
import { HomeFaq } from "@/components/home-faq";
import { DonationPageSkeleton } from "@/components/route-loading";
import { HOME_SHELL_INNER_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";
import { publicPageMetadata } from "@/lib/site-metadata";

const homeTitle = `${APP_NAME} — Receive Bitcoin Support Privately`;
const homeDescription =
  "Create a free, open-source Bitcoin donation page using Lightning Address, BOLT12, Silent Payments and BIP47. No personal-data signup or platform fees. Donations go directly to your wallet.";

export const metadata = publicPageMetadata({
  title: { absolute: homeTitle },
  description: homeDescription,
  pathname: "/",
  socialTitle: homeTitle,
});

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className={HOME_SHELL_INNER_CLASS}>
      <div className="grid gap-16 sm:gap-20">
        <HomeHero />
        <HomeTrustStrip />
        <HomeProblem />
        <HomeHowItWorks />
        <Suspense fallback={<DonationPageSkeleton />}>
          <ExampleDonationPage />
        </Suspense>
        <HomePaymentMethods />
        <HomeDirectWallet />
        <HomeOpenSource />
        <HomeUseCases />
        <HomeFree />
        <HomeFaq />
        <HomeFinalCta />
      </div>
    </div>
  );
}
