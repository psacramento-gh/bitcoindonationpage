const audiences = [
  "Open-source developers",
  "Researchers",
  "Journalists",
  "Creators",
  "Educators",
  "Community projects & NGOs",
] as const;

export function HomeAudience() {
  return (
    <section className="grid gap-5 scroll-mt-8">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Made for independent work</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          For people and projects that want an easy way to receive Bitcoin support without putting another
          platform in control of their money.
        </p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {audiences.map((label) => (
          <li key={label} className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-foreground">
            {label}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">Or anyone with something worth supporting.</p>
    </section>
  );
}
