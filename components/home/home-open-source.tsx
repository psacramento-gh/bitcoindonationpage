import Link from "next/link";
import { APP_NAME, GITHUB_REPO_URL } from "@/lib/constants";

export function HomeOpenSource() {
  return (
    <section id="open-source" tabIndex={-1} className="grid gap-5 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Don&apos;t just take our word for it</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          {APP_NAME} is open source. The code that powers the service is public, so developers and researchers
          can inspect how pages are created, what information is stored and how payment information is
          presented.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View source on GitHub →
        </a>
        <Link href="/privacy" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Read the privacy policy →
        </Link>
      </div>
      <p className="rounded-xl bg-muted/60 px-4 py-4 text-sm font-medium text-foreground">
        {APP_NAME} cannot access your wallet or your funds.
      </p>
    </section>
  );
}
