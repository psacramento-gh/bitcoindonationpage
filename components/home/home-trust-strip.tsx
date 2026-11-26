import { CodeXmlIcon, ShieldIcon, UserRoundXIcon, WalletIcon } from "lucide-react";

const items = [
  {
    title: "Free and open source",
    body: "No subscriptions, paid features or platform fees.",
    icon: CodeXmlIcon,
  },
  {
    title: "Non-custodial",
    body: "Donations go directly to your configured payment destinations.",
    icon: WalletIcon,
  },
  {
    title: "No personal data required",
    body: "No conventional account or mandatory identity verification to create a page.",
    icon: UserRoundXIcon,
  },
  {
    title: "Privacy by design",
    body: "Support for privacy-enhancing Bitcoin payment methods, with limitations that vary by method.",
    icon: ShieldIcon,
  },
] as const;

export function HomeTrustStrip() {
  return (
    <section aria-label="Why Bitcoin Donation Page" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ title, body, icon: Icon }) => (
        <div key={title} className="grid gap-2 rounded-xl bg-muted/60 px-4 py-4">
          <div className="flex items-center gap-2">
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">{title}</p>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{body}</p>
        </div>
      ))}
    </section>
  );
}