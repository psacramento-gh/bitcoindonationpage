"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { APP_NAME, GITHUB_ISSUES_URL, GITHUB_REPO_URL } from "@/lib/constants";

const faqs = [
  {
    question: "What is Bitcoin Donation Page?",
    answer: `${APP_NAME} enables people to create shareable pages containing their Bitcoin payment information, so supporters can pay them directly.`,
  },
  {
    question: "Who can use Bitcoin Donation Page?",
    answer:
      "Anyone. You do not need to prove financial exclusion or belong to a particular group. The project is open to everyone.",
  },
  {
    question: "Is Bitcoin Donation Page free?",
    answer:
      "Yes. There are no platform fees, subscriptions or paid features. Bitcoin network fees and wallet provider fees may still apply.",
  },
  {
    question: "Do I need a bank account?",
    answer:
      "You do not need a bank account to receive Bitcoin through a compatible wallet. Converting Bitcoin to local currency, if you choose to do so, may involve exchanges or other services with their own requirements.",
  },
  {
    question: "Do I need to provide personal information?",
    answer:
      "Creating a donation page does not require mandatory personal information or conventional account registration. Information you voluntarily publish on your page may be public. Hosting infrastructure may handle technical metadata as described in the privacy policy.",
  },
  {
    question: "Do I need a Bitcoin wallet?",
    answer:
      "You need compatible Bitcoin payment details before creating a page, usually from a wallet or payment service you already use. See independent resources linked on the homepage or at bitcoin.org for wallet basics.",
  },
  {
    question: "Does Bitcoin Donation Page hold my funds?",
    answer:
      "No. The platform never receives or holds donations on your behalf. Payments go from supporters to the payment destinations you configure.",
  },
  {
    question: "Does Bitcoin Donation Page track donations?",
    answer:
      "No. The service publishes payment information. It does not process, track or confirm payments.",
  },
  {
    question: "Are Bitcoin donations anonymous?",
    answer:
      "No. Bitcoin is not inherently anonymous. Supported payment methods have different privacy characteristics, and on-chain activity may remain publicly observable.",
  },
  {
    question: "Can Bitcoin donations be censored?",
    answer:
      "Bitcoin reduces dependence on some centralized financial intermediaries, but internet access, wallet providers, infrastructure and applicable laws still matter. Using Bitcoin does not guarantee uninterrupted access everywhere.",
  },
  {
    question: "Which Bitcoin payment methods are supported?",
    answer:
      "Lightning Address, BOLT 12 offers, Silent Payments and BIP47 payment codes. The homepage explains how they differ.",
  },
  {
    question: "How can donors verify a donation recipient?",
    answer:
      "From Manage, you can optionally verify association with a GitHub profile or a domain you control. Verification helps donors confirm a link between a page and an online identity; it does not prove legal identity or trustworthiness.",
  },
  {
    question: "How do I manage my donation page?",
    answer:
      "When you create a page you receive an Edit Key. Use it on the Edit page flow to update your donation page. Keep the key private and backed up.",
  },
  {
    question: "What happens if I lose my Edit Key?",
    answer:
      "It cannot be recovered. The service stores only a one-way verifier, not the raw key. Without your Edit Key you cannot edit or delete your page.",
  },
  {
    question: "Is receiving Bitcoin donations legal?",
    answer:
      "Laws, tax obligations, fundraising rules and reporting duties vary by jurisdiction. The platform does not provide legal or tax advice.",
  },
  {
    question: "Can I convert Bitcoin donations into local currency?",
    answer:
      "Conversion depends on your circumstances and available exchange or payment services, which may require identity verification or impose regional restrictions.",
  },
  {
    question: "What makes Bitcoin Donation Page different?",
    answer:
      "It is free, open source, non-custodial and privacy-conscious by design, with no mandatory personal information and no platform payment monitoring.",
  },
  {
    question: "How is the project funded?",
    answer:
      "The project is maintained as free and open-source software. There are no platform fees or paid features. Community contributions on GitHub help improve the application over time.",
  },
  {
    question: "How can I contribute or become a partner?",
    answer: `Open a discussion or issue on GitHub (${GITHUB_ISSUES_URL}) for bugs, ideas and contributions. For partnership conversations, use the contact address in the mission section on this page.`,
  },
] as const;

export function HomeFaq() {
  return (
    <section id="faq" tabIndex={-1} className="grid gap-4 scroll-mt-16 outline-none">
      <h2 className="text-2xl font-medium tracking-tight">Frequently asked questions</h2>
      <p className="text-sm text-muted-foreground">
        More technical detail is available in the{" "}
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          project documentation on GitHub
        </a>
        .
      </p>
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