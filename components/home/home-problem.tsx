import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { APP_NAME } from "@/lib/constants";

const comparisonRows = [
  {
    traditional: "Account creation may require approval.",
    bitcoin: "No account approval is required by the Bitcoin protocol.",
  },
  {
    traditional: "Services may be geographically restricted.",
    bitcoin: "Bitcoin operates as a global payment network.",
  },
  {
    traditional: "Identity verification is commonly required.",
    bitcoin: "Bitcoin itself does not require identity verification.",
  },
  {
    traditional: "Financial institutions may freeze or restrict accounts.",
    bitcoin: "Self-custody enables individuals to retain direct control over their funds.",
  },
  {
    traditional: "Payments may depend on centralized intermediaries.",
    bitcoin: "Peer-to-peer payments are possible.",
  },
  {
    traditional: "International payments may involve additional restrictions, delays and fees.",
    bitcoin: "Cross-border Bitcoin payments are possible without traditional banking infrastructure.",
  },
  {
    traditional: "Financial services may require personal information.",
    bitcoin: "Bitcoin supports payment methods with different privacy characteristics.",
  },
  {
    traditional: "Payment infrastructure may require subscriptions or technical setup.",
    bitcoin: `${APP_NAME} provides a free way to publish compatible payment details.`,
  },
] as const;

export function HomeProblem() {
  return (
    <section id="barriers" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Traditional financial systems have limitations. Bitcoin offers an alternative.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Receiving financial support is not equally accessible to everyone. Depending on where you live, your
          circumstances and the services available to you, conventional payment systems may introduce financial,
          geographical or administrative barriers.
        </p>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Bitcoin offers a different way to receive financial support, with less dependence on traditional financial
          infrastructure.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-[50%] font-medium">
              Traditional financial services
            </TableHead>
            <TableHead scope="col" className="w-[50%] font-medium">
              Bitcoin
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {comparisonRows.map(({ traditional, bitcoin }) => (
            <TableRow key={traditional}>
              <TableCell className="align-top text-muted-foreground">{traditional}</TableCell>
              <TableCell className="align-top">{bitcoin}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-sm leading-6 text-muted-foreground text-pretty">
        Bitcoin has its own limitations, including price volatility, transaction fees, wallet compatibility
        requirements, internet access requirements and different privacy properties. Third-party wallet providers
        and exchange services may impose additional restrictions or identity requirements. Control over received
        funds depends on the wallet or payment service you use.
      </p>
    </section>
  );
}