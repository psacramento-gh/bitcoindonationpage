"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { PaymentMethodFacts } from "@/components/method-meta";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PAYMENT_METHODS, type PaymentMethodCopy } from "@/lib/payment-methods";

const COMPARISON_METHODS = Object.values(PAYMENT_METHODS);

function PaymentMethodComparisonTable() {
  return (
    <Table aria-label="Payment method strengths and limitations" className="min-w-[36rem]">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[22%]" scope="col">
            Method
          </TableHead>
          <TableHead className="w-[39%]" scope="col">
            Strengths
          </TableHead>
          <TableHead className="w-[39%]" scope="col">
            Limitations
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {COMPARISON_METHODS.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="whitespace-normal align-top font-semibold">{item.name}</TableCell>
            <TableCell className="whitespace-normal align-top text-muted-foreground">
              {item.strengths}
            </TableCell>
            <TableCell className="whitespace-normal align-top text-muted-foreground">
              {item.limitations}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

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
          <PaymentMethodFacts method={method} note={<PaymentMethodComparisonTable />} />
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
