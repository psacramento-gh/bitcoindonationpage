import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  return (
    <section className="grid gap-6">
      <p className="text-sm font-medium text-primary">Open source · Bitcoin only · Non-custodial</p>
      <h1 className="text-4xl font-medium tracking-tight text-balance sm:text-5xl">
        Receive support in Bitcoin when other options aren&apos;t available.
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground text-pretty">
        Create a free, privacy-conscious Bitcoin donation page without a bank account, personal information or your
        own server. Share it anywhere and receive donations directly in your wallet.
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
        No platform fees. No intermediaries holding your funds. Free and open source.
      </p>
    </section>
  );
}
