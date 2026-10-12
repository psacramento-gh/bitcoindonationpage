import { KeyRoundIcon } from "lucide-react";

type Step = {
  step: string;
  title: string;
  body: string;
  detail: string;
  methods?: readonly string[];
};

const steps: Step[] = [
  {
    step: "1",
    title: "Add your payment methods",
    body: "Add one or more Bitcoin payment methods from wallets you already use.",
    detail: "No traditional reusable Bitcoin address.",
    methods: ["Lightning Address", "BOLT12", "Silent Payments", "BIP47"],
  },
  {
    step: "2",
    title: "Make the page yours",
    body: "Add a title, short description, image and links if you want.",
    detail: "No email address or personal-data registration is required.",
  },
  {
    step: "3",
    title: "Share your page",
    body: "Publish one link wherever people already find your work.",
    detail: "When someone supports you, the payment goes from their wallet directly to yours.",
  },
];

export function HomeHowItWorks() {
  return (
    <section id="how-it-works" className="grid gap-6 scroll-mt-8">
      <h2 className="text-2xl font-medium tracking-tight text-balance">Create your page in a few minutes</h2>
      <ol className="grid gap-6">
        {steps.map(({ step, title, body, detail, methods }) => (
          <li key={step} className="grid gap-3 rounded-xl border border-border/80 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {step}
              </span>
              <h3 className="text-lg font-medium">{title}</h3>
            </div>
            <p className="text-muted-foreground">{body}</p>
            {methods ? (
              <ul className="flex flex-wrap gap-2">
                {methods.map((method) => (
                  <li key={method} className="rounded-lg bg-muted/60 px-3 py-1.5 text-sm text-foreground">
                    {method}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="text-sm text-muted-foreground">{detail}</p>
          </li>
        ))}
      </ol>
      <div className="flex items-start gap-3 rounded-xl bg-muted/60 px-4 py-4">
        <KeyRoundIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">
          Your Edit Key gives you access to the page later. Keep it safe.
        </p>
      </div>
    </section>
  );
}
