function SkeletonBlock({ className }: { className: string }) {
  return <div className={`rounded-md bg-muted ${className}`} />;
}

export function DonationPageSkeleton() {
  return (
    <article className="grid animate-pulse gap-8" aria-busy="true" aria-label="Loading donation page">
      <header className="grid gap-4">
        <SkeletonBlock className="size-8 rounded-full" />
        <div className="grid gap-3">
          <SkeletonBlock className="h-9 w-2/3" />
          <div className="grid gap-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>
        </div>
      </header>
      <section className="grid gap-4">
        <SkeletonBlock className="h-7 w-48" />
        <SkeletonBlock className="h-32 rounded-xl" />
      </section>
    </article>
  );
}

export function ManagePageSkeleton() {
  return (
    <div className="grid animate-pulse gap-8" aria-busy="true" aria-label="Loading editor">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid flex-1 gap-2">
          <SkeletonBlock className="h-8 w-56" />
          <SkeletonBlock className="h-4 w-full max-w-md" />
        </div>
        <SkeletonBlock className="h-11 w-24 rounded-lg" />
      </div>
      <div className="grid gap-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="grid gap-2">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function VisitPageSkeleton() {
  return (
    <div className="grid animate-pulse gap-5" aria-busy="true" aria-label="Loading edit form">
      <div className="grid gap-2">
        <SkeletonBlock className="h-8 w-40" />
        <SkeletonBlock className="h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-2">
        <SkeletonBlock className="h-4 w-20" />
        <SkeletonBlock className="h-11 w-full rounded-lg" />
      </div>
      <SkeletonBlock className="h-11 w-28 rounded-lg" />
    </div>
  );
}
