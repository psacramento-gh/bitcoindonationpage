import { CtaLink } from "@/components/cta-link";

export function HomeFinalCta() {
  return (
    <section className="grid gap-5 rounded-2xl border border-border/80 px-5 py-8 text-center sm:px-8">
      <div className="mx-auto grid max-w-xl gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Create a page you can confidently share
        </h2>
        <p className="text-muted-foreground text-pretty">
          One simple page. Modern Bitcoin payment methods. No personal-data signup, no platform fee, and
          donations go straight to your wallet.
        </p>
      </div>
      <div className="flex justify-center">
        <CtaLink href="/create">Create your donation page</CtaLink>
      </div>
      <p className="text-sm text-muted-foreground">Free · Open source · Takes only a few minutes</p>
    </section>
  );
}
