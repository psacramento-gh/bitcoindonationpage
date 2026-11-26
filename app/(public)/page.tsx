import { Suspense } from "react";
import { ExampleDonationPage } from "@/components/example-donation-page";
import { HomeDifferentiators } from "@/components/home/home-differentiators";
import { HomeFinalCta } from "@/components/home/home-final-cta";
import { HomeHero } from "@/components/home/home-hero";
import { HomeHowItWorks } from "@/components/home/home-how-it-works";
import { HomeMission } from "@/components/home/home-mission";
import { HomePaymentMethods } from "@/components/home/home-payment-methods";
import { HomeProblem } from "@/components/home/home-problem";
import { HomeTrustStrip } from "@/components/home/home-trust-strip";
import { HomeUseCases } from "@/components/home/home-use-cases";
import { HomeWhyBitcoin } from "@/components/home/home-why-bitcoin";
import { HomeFaq } from "@/components/home-faq";
import { DonationPageSkeleton } from "@/components/route-loading";
import { HOME_SHELL_INNER_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";
import { publicPageMetadata } from "@/lib/site-metadata";

const homeTitle = `${APP_NAME} — Free, Private-by-Design Bitcoin Donations`;
const homeDescription =
  "Create a free, open-source Bitcoin donation page. Receive support directly using privacy-enhancing payment methods, without mandatory personal information or platform fees.";
const homeSocialTitle = "Receive Bitcoin Donations. Without Unnecessary Barriers.";
const homeSocialDescription =
  "Create a free Bitcoin donation page and receive financial support directly. Privacy-conscious, non-custodial and open source.";

export const metadata = publicPageMetadata({
  title: { absolute: homeTitle },
  description: homeDescription,
  pathname: "/",
  socialTitle: homeSocialTitle,
  socialDescription: homeSocialDescription,
});

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className={HOME_SHELL_INNER_CLASS}>
      <div className="grid gap-16 sm:gap-20">
        <HomeHero />
        <HomeTrustStrip />
        <Suspense fallback={<DonationPageSkeleton />}>
          <ExampleDonationPage />
        </Suspense>
        <HomeProblem />
        <HomeUseCases />
        <HomeWhyBitcoin />
        <HomeDifferentiators />
        <HomePaymentMethods />
        <HomeHowItWorks />
        <HomeMission />
        <HomeFaq />
        <HomeFinalCta />
      </div>
    </div>
  );
}