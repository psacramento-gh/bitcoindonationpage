import { APP_NAME } from "@/lib/constants";

export function HomeFree() {
  return (
    <section className="grid gap-6 scroll-mt-8">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Free means free</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          There is no subscription, no paid tier and no platform percentage. Creating and maintaining your
          donation page is free.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border/80 px-5 py-6">
          <p className="text-4xl font-medium tracking-tight">€0</p>
          <p className="mt-2 text-sm text-muted-foreground">monthly fee</p>
        </div>
        <div className="rounded-xl border border-border/80 px-5 py-6">
          <p className="text-4xl font-medium tracking-tight">0%</p>
          <p className="mt-2 text-sm text-muted-foreground">donation fee</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {APP_NAME} is an open-source project, not a payment intermediary.
      </p>
    </section>
  );
}
