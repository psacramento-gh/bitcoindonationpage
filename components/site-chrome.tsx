import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { APP_NAME } from "@/lib/constants";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
        <Link href="/" className="text-sm font-medium tracking-tight">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-1">
          {!compact ? (
            <>
              <Link
                href="/create"
                className="inline-flex h-11 items-center px-3 text-sm text-muted-foreground hover:text-foreground"
              >
                Create
              </Link>
              <Link
                href="/visit"
                className="inline-flex h-11 items-center px-3 text-sm text-muted-foreground hover:text-foreground"
              >
                Edit
              </Link>
            </>
          ) : null}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground">
        <p>Payments go directly to the recipient wallet.</p>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/visit" className="hover:text-foreground">
            Edit a page
          </Link>
        </div>
      </div>
    </footer>
  );
}
