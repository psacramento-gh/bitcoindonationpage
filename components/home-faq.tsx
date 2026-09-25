"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { SESSION_TTL_DAYS } from "@/lib/constants";

const faqs = [
  {
    question: "Do I need a Bitcoin wallet?",
    answer:
      "Yes. You need a wallet or service that can provide at least one supported payment method so donors can pay you directly. Traditional reusable Bitcoin addresses are not supported.",
  },
  {
    question: "Which payment methods can I add?",
    answer:
      "Lightning Address, BOLT 12, Silent Payments, and BIP47. You can add any one or more of these.",
  },
  {
    question: "How do I edit my page?",
    answer: `Go to Edit an existing page, paste your Edit Key, and continue. After a successful check, that browser can manage the page for ${SESSION_TTL_DAYS} days.`,
  },
  {
    question: "What happens if I lose my Edit Key?",
    answer:
      "It cannot be recovered. The service stores only a one-way verifier, not the raw key. Without your Edit Key you cannot edit or delete your page.",
  },
  {
    question: "What information do I need to create an account?",
    answer:
      "You don't create an account. No personal information or email is required. You publish a page with a title, introduction, URL slug, at least one payment method, and your Edit Key.",
  },
  {
    question: "What information is stored?",
    answer:
      "Public page content—title, introduction, optional links, and URL slug—plus the payment identifiers you provide. The raw Edit Key is not stored, only a one-way verifier. Donations are not tracked and funds are not held. Infrastructure providers may process standard operational request data needed to run the site.",
  },
  {
    question: "Is it really free?",
    answer:
      "Yes. The project is free and open source. There is no subscription, page fee, or platform cut. Wallet and network fees may still apply.",
  },
] as const;

export function HomeFaq() {
  return (
    <section className="grid gap-4">
      <h2 className="text-sm font-medium text-muted-foreground">FAQ</h2>
      <div>
        {faqs.map(({ question, answer }) => (
          <Collapsible.Root key={question} defaultOpen={false} className="border-b border-border">
            <Collapsible.Trigger className="flex w-full items-center justify-between gap-3 rounded-lg py-4 text-left text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              {question}
              <ChevronDownIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
              />
            </Collapsible.Trigger>
            <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
              <p className="pb-4 text-sm leading-6 text-muted-foreground">{answer}</p>
            </Collapsible.Panel>
          </Collapsible.Root>
        ))}
      </div>
    </section>
  );
}
