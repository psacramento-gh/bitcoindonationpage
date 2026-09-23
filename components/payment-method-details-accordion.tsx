"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { PaymentMethodFacts } from "@/components/method-meta";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function PaymentMethodDetailsAccordion({ method }: { method: PaymentMethodCopy }) {
  return (
    <Collapsible.Root
      defaultOpen={false}
      className="-mx-(--card-spacing) border-t border-border px-(--card-spacing)"
    >
      <Collapsible.Trigger className="flex w-full items-center justify-between gap-3 rounded-lg pt-4 text-left text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        About this payment method
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
        <div className="pt-4">
          <PaymentMethodFacts method={method} />
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
