import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  return (
    <section className="grid gap-6">
      <h1 className="text-4xl font-medium tracking-tight text-balance sm:text-5xl">
        Create your free Bitcoin donation page.
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground text-pretty">
        Receive financial support directly using privacy-enhancing Bitcoin payment methods. No personal data
        required. No traditional payment intermediaries.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <CtaLink href="/create">Create your donation page</CtaLink>
        <Button
          nativeButton={false}
          render={<Link href="/#example" />}
          variant="outline"
          className="h-11 px-4"
        >
          Explore an example
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Free and open source · Non-custodial · No personal data required · Privacy by design
      </p>
    </section>
  );
}