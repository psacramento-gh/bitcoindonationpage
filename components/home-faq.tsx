"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { APP_NAME, SESSION_TTL_DAYS } from "@/lib/constants";

const FAQ_ITEMS = [
  {
    question: "Do I need a Bitcoin wallet?",
    answer:
      "Yes. You need a Bitcoin wallet that supports at least one of the payment methods offered on your donation page. Lightning Address and BOLT 12 require a Lightning-capable wallet. Silent Payments and BIP47 require an on-chain wallet that supports those standards.",
  },
  {
    question: "Which payment methods can I add?",
    answer: `${APP_NAME} supports Lightning Address, BOLT 12, Silent Payments, and BIP47. You can add one or more of these methods. Traditional reusable on-chain Bitcoin addresses are not supported.`,
  },
  {
    question: "How do I edit my page?",
    answer: `Go to the Edit page, paste your Edit Key, and submit. If the key is recognized, you get a ${SESSION_TTL_DAYS}-day editing session in this browser and are taken to the manage page. The Edit Key itself is not stored in the session. When the session expires, paste your Edit Key again to continue editing.`,
  },
  {
    question: "What happens if I lose my Edit Key?",
    answer:
      "The Edit Key cannot be recovered. Without it, you cannot edit or delete your donation page. Your public page stays live at its URL unless you deleted it while you still had access, or the site operator deactivates it.",
  },
  {
    question: "What information do I need to create an account?",
    answer:
      "You need a page title, introduction, custom URL, and at least one supported payment method from your wallet. Creating an account does not require an email address, name, phone number, or other personal information.",
  },
  {
    question: "What information is stored?",
    answer: `${APP_NAME} stores your page title, introduction, optional external links, URL slug, and the public payment identifiers you provide. It stores a one-way hash of your Edit Key, not the key itself, plus a visual page fingerprint derived from that key. Edit sessions use hashed tokens. The service does not track Bitcoin payments or confirm donations. Infrastructure providers such as the host and database may process standard operational request data needed to run the website.`,
  },
  {
    question: "Is it really free?",
    answer: `Yes. There is no subscription, page fee, or platform cut from your donations. Every supported payment method is available at no charge from ${APP_NAME}. Wallet and network fees may still apply when you or your supporters send Bitcoin.`,
  },
] as const;

export function HomeFaq() {
  return (
    <section className="grid gap-4">
      <h2 className="text-sm font-medium text-muted-foreground">FAQ</h2>
      <div className="divide-y divide-border rounded-xl border border-border">
        {FAQ_ITEMS.map(({ question, answer }) => (
          <Collapsible.Root key={question} defaultOpen={false} className="px-4">
            <h3>
              <Collapsible.Trigger
                className="flex w-full items-center justify-between gap-3 py-4 text-left text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {question}
                <ChevronDownIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
                />
              </Collapsible.Trigger>
            </h3>
            <Collapsible.Panel
              className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden"
            >
              <p className="pb-4 text-sm text-muted-foreground">{answer}</p>
            </Collapsible.Panel>
          </Collapsible.Root>
        ))}
      </div>
    </section>
  );
}
