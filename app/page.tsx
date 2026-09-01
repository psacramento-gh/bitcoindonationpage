import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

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
          <Button nativeButton={false} render={<Link href="/create" />} className="h-11 px-4">
            Create donation page
          </Button>
          <Button nativeButton={false} render={<Link href="/visit" />} variant="outline" className="h-11 px-4">
            Edit an existing page
          </Button>
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">How it works</h2>
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          {[
            "No account required",
            "Bitcoin only",
            "We never hold your funds",
            "Payments go directly to your wallet",
            "No donation tracking",
            "Edit your page with your Edit Key",
          ].map((item) => (
            <li key={item} className="rounded-xl bg-muted/60 px-4 py-3">
              {item}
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
