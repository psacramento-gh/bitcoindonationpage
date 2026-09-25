import Link from "next/link";
import { CtaLink } from "@/components/cta-link";
import { InlineNavLink, NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { APP_NAME, GITHUB_REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const SHELL_INNER_CLASS = "mx-auto w-full max-w-2xl px-4";
export const ADMIN_SHELL_INNER_CLASS = "mx-auto w-full max-w-6xl px-4";
export const PAGE_TITLE_CLASS = "text-2xl font-medium tracking-tight";

export function SiteHeader({
  compact = false,
  isHomepage = false,
}: {
  compact?: boolean;
  isHomepage?: boolean;
}) {
  return (
    <header className="border-b bg-background/80 backdrop-blur">
      <div
        className={cn(
          compact ? ADMIN_SHELL_INNER_CLASS : SHELL_INNER_CLASS,
          "flex h-14 items-center justify-between gap-3"
        )}
      >
        <Link href="/" className="text-sm font-medium tracking-tight">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-1">
          {!compact ? (
            isHomepage ? (
              <>
                <NavLink href="#how-it-works" className="hidden px-3 sm:inline-flex">
                  How it works
                </NavLink>
                <NavLink
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden px-3 sm:inline-flex"
                >
                  GitHub
                </NavLink>
                <NavLink href="/visit" className="px-3">
                  Edit your page
                </NavLink>
                <CtaLink href="/create" className="ml-1">
                  Create your page
                </CtaLink>
              </>
            ) : (
              <>
                <NavLink href="/create" className="px-3">
                  Create
                </NavLink>
                <NavLink href="/visit" className="px-3">
                  Edit
                </NavLink>
              </>
            )
          ) : null}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="mt-auto border-t">
      <div
        className={cn(
          compact ? ADMIN_SHELL_INNER_CLASS : SHELL_INNER_CLASS,
          "flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-muted-foreground"
        )}
      >
        <p>Payments go directly to the recipient wallet.</p>
        <div className="flex gap-4">
          <InlineNavLink href="/privacy">Privacy</InlineNavLink>
          <InlineNavLink href="/visit">Edit a page</InlineNavLink>
        </div>
      </div>
    </footer>
  );
}
