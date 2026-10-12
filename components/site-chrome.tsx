import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { InlineNavLink, NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { APP_NAME, EXAMPLE_PAGE_SLUG, GITHUB_REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const SHELL_INNER_CLASS = "mx-auto w-full max-w-2xl px-4";
export const HOME_SHELL_INNER_CLASS = "mx-auto w-full max-w-3xl px-4";
export const ADMIN_SHELL_INNER_CLASS = "mx-auto w-full max-w-6xl px-4";
export const PAGE_TITLE_CLASS = "text-2xl font-medium tracking-tight";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b bg-background/80 backdrop-blur">
      <div
        className={cn(
          compact ? ADMIN_SHELL_INNER_CLASS : HOME_SHELL_INNER_CLASS,
          "flex h-14 items-center justify-between gap-3"
        )}
      >
        <Link
          href="/"
          className="min-w-0 truncate text-sm font-medium tracking-tight sm:min-w-fit sm:overflow-visible sm:whitespace-nowrap"
        >
          {APP_NAME}
        </Link>
        {!compact ? (
          <nav className="flex shrink-0 items-center gap-1" aria-label="Primary">
            <div className="mr-1 hidden items-center gap-1 md:flex">
              <NavLink href="/#how-it-works" className="px-2.5">
                How it works
              </NavLink>
              <NavLink href="/#example" className="px-2.5">
                Example
              </NavLink>
              <NavLink href="/#faq" className="px-2.5">
                FAQ
              </NavLink>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center px-2.5 text-sm text-muted-foreground hover:text-foreground"
              >
                GitHub
              </a>
            </div>
            <Button
              nativeButton={false}
              render={<Link href="/visit" />}
              variant="outline"
              size="sm"
              className="h-9 px-2.5 sm:px-3"
            >
              <span className="sm:hidden">Edit</span>
              <span className="hidden sm:inline">Edit page</span>
            </Button>
            <CtaLink href="/create" className="h-9 px-2.5 text-sm sm:px-3">
              <span className="sm:hidden">Create</span>
              <span className="hidden sm:inline">Create page</span>
            </CtaLink>
            <ThemeToggle className="size-9" />
          </nav>
        ) : (
          <nav className="flex items-center gap-1">
            <ThemeToggle />
          </nav>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="mt-auto border-t">
      <div
        className={cn(
          compact ? ADMIN_SHELL_INNER_CLASS : HOME_SHELL_INNER_CLASS,
          "grid gap-6 py-8 text-sm text-muted-foreground"
        )}
      >
        {!compact ? (
          <>
            <p>Open-source software for receiving Bitcoin support.</p>
            <div className="flex flex-wrap gap-x-10 gap-y-6">
              <div className="grid gap-2">
                <p className="font-medium text-foreground">Product</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  <InlineNavLink href="/create">Create</InlineNavLink>
                  <InlineNavLink href="/visit">Edit</InlineNavLink>
                  <InlineNavLink href={`/${EXAMPLE_PAGE_SLUG}`}>Example</InlineNavLink>
                  <InlineNavLink href="/#payment-methods">Payment methods</InlineNavLink>
                  <InlineNavLink href="/#faq">FAQ</InlineNavLink>
                </div>
              </div>
              <div className="grid gap-2">
                <p className="font-medium text-foreground">Project</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center hover:text-foreground"
                  >
                    GitHub
                  </a>
                  <InlineNavLink href="/privacy">Privacy</InlineNavLink>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p>Payments go directly to the recipient wallet.</p>
        )}
      </div>
    </footer>
  );
}
