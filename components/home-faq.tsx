"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";

const faqs = [
  {
    question: "Is Bitcoin Donation Page really free?",
    answer: "Yes. There are no subscription fees, page fees or platform percentages.",
  },
  {
    question: "Do you receive or hold my donations?",
    answer:
      "No. Payments go from the supporter's wallet directly to the payment method you provide.",
  },
  {
    question: "What personal information do I have to provide?",
    answer:
      "You don't need to register an email address, phone number, name or other personal information to create a page.",
  },
  {
    question: "How do I edit my page?",
    answer:
      "When you create your page, you receive an Edit Key. The key gives you access to edit it later.",
  },
  {
    question: "What happens if I lose my Edit Key?",
    answer:
      "It cannot be recovered. The service stores only a one-way verifier, not the raw key. Without your Edit Key you cannot edit or delete your page.",
  },
  {
    question: "Which Bitcoin payment methods can I use?",
    answer: "Lightning Address, BOLT12, Silent Payments and BIP47.",
  },
  {
    question: "Why can't I add a normal Bitcoin address?",
    answer:
      "Repeatedly publishing the same Bitcoin address can make transactions easier to link. Bitcoin Donation Page is intentionally designed around payment methods that avoid that pattern.",
  },
  {
    question: "Does Bitcoin Donation Page make donations anonymous?",
    answer:
      "No. These payment methods can improve privacy in specific ways, but neither Bitcoin nor Bitcoin Donation Page should be treated as an anonymity guarantee.",
  },
] as const;

export function HomeFaq() {
  return (
    <section id="faq" tabIndex={-1} className="grid gap-4 scroll-mt-16 outline-none">
      <h2 className="text-2xl font-medium tracking-tight">FAQ</h2>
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
