import { IdCardIcon, ServerIcon, WaypointsIcon } from "lucide-react";

const painPoints = [
  {
    title: "Reused addresses expose activity",
    body: "Publishing the same Bitcoin address repeatedly makes transactions associated with that address easier to follow.",
    icon: WaypointsIcon,
  },
  {
    title: "Donation platforms often want your identity",
    body: "Many services expect an email address, account or other personal information before you can receive support.",
    icon: IdCardIcon,
  },
  {
    title: "Running payment infrastructure is overkill",
    body: "Hosting and maintaining a payment server can be too much for someone who simply wants a page where people can support their work.",
    icon: ServerIcon,
  },
] as const;

export function HomeProblem() {
  return (
    <section id="problem" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Receiving Bitcoin shouldn&apos;t mean publishing a permanent Bitcoin address
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          A traditional donation address is easy to publish, but reusing it can expose your transaction history.
          Other donation platforms may require personal information, charge fees or put another service between
          you and the people supporting you.
        </p>
      </div>
      <ul className="grid gap-4">
        {painPoints.map(({ title, body, icon: Icon }) => (
          <li key={title} className="grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted/60">
              <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="grid gap-1">
              <h3 className="text-base font-medium">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-base font-medium text-foreground">
        Bitcoin Donation Page is the simpler alternative.
      </p>
    </section>
  );
}
