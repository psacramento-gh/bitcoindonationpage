import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  return (
    <section className="grid gap-6">
      <p className="text-sm font-medium text-primary">Open source · Bitcoin only · Non-custodial</p>
      <h1 className="text-4xl font-medium tracking-tight text-balance sm:text-5xl">
        A simple, free and privacy-first way to receive support in Bitcoin.
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground text-pretty">
        Create a professional donation page for free and share it anywhere. Supporters can send Bitcoin using
        modern, privacy-conscious payment methods. No personal details required, no platform fees, and donations go
        directly to your wallet.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <CtaLink href="/create">Create your donation page</CtaLink>
        <Button
          nativeButton={false}
          render={<Link href="/#example" />}
          variant="outline"
          className="h-11 px-4"
        >
          See an example
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Free and open source. Edit your page anytime with your Edit Key.
      </p>
    </section>
  );
}
