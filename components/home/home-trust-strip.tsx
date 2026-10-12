import { CodeXmlIcon, ShieldIcon, UserRoundXIcon, WalletIcon } from "lucide-react";

const items = [
  {
    title: "No personal-data signup",
    body: "No email, phone number or identity required.",
    icon: UserRoundXIcon,
  },
  {
    title: "Direct to your wallet",
    body: "We never receive or hold donations.",
    icon: WalletIcon,
  },
  {
    title: "Privacy-conscious payments",
    body: "No reusable Bitcoin address on your page.",
    icon: ShieldIcon,
  },
  {
    title: "Open source",
    body: "The code is public and can be inspected.",
    icon: CodeXmlIcon,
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
