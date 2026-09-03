import Link from "next/link";
import { DonationNetwork } from "@/components/hero/donation-network";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden">
      <DonationNetwork className="absolute inset-0" />
      <div className={cn(SHELL_INNER_CLASS, "relative z-10 grid gap-6")}>
        <p className="text-sm font-medium text-primary">Bitcoin only · No account · No custody</p>
        <h1 className="text-4xl font-medium tracking-tight text-balance">
          Receive Bitcoin donations privately
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground text-pretty">
          Create a simple donation page with Lightning and privacy-conscious Bitcoin payment methods. No account. No custody. Payments go directly to your wallet.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href="/create" />} className="h-11 px-4">
            Create donation page
          </Button>
          <Button nativeButton={false} render={<Link href="/visit" />} variant="outline" className="h-11 px-4">
            Edit an existing page
          </Button>
        </div>
      </div>
    </section>
  );
}
