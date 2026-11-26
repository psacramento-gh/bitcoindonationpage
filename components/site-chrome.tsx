import Link from "next/link";
import type { ReactNode } from "react";
import { CtaLink } from "@/components/cta-link";
import { InlineNavLink, NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  APP_NAME,
  GITHUB_ISSUES_URL,
  GITHUB_REPO_URL,
  MAINTAINER_CONTACT_EMAIL,
  MAINTAINER_SITE_URL,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export const SHELL_INNER_CLASS = "mx-auto w-full max-w-2xl px-4";
export const HOME_SHELL_INNER_CLASS = "mx-auto w-full max-w-3xl px-4";
export const ADMIN_SHELL_INNER_CLASS = "mx-auto w-full max-w-6xl px-4";
export const PAGE_TITLE_CLASS = "text-2xl font-medium tracking-tight";

/** Slightly distinct from page `background` for header and footer chrome. */
export const SITE_CHROME_SURFACE_CLASS = "bg-muted";

export type SiteHeaderMode = "full" | "admin" | "donation";

export function SiteHeader({ mode = "full" }: { mode?: SiteHeaderMode }) {
  const minimalNav = mode !== "full";
  const innerClass =
    mode === "admin"
      ? ADMIN_SHELL_INNER_CLASS
      : mode === "donation"
        ? SHELL_INNER_CLASS
        : HOME_SHELL_INNER_CLASS;

  return (
    <header className={cn("sticky top-0 z-40 border-b", SITE_CHROME_SURFACE_CLASS)}>
      <div
        className={cn(
          innerClass,
          "flex h-14 items-center justify-between gap-3"
        )}
      >
        <Link
          href="/"
          className="min-w-0 truncate text-sm font-medium tracking-tight sm:min-w-fit sm:overflow-visible sm:whitespace-nowrap"
        >
          {APP_NAME}
        </Link>
        {!minimalNav ? (
          <nav className="flex shrink-0 items-center gap-1" aria-label="Primary">
            <div className="mr-1 hidden items-center gap-1 lg:flex">
              <NavLink href="/#how-it-works" className="px-2.5">
                How it works
              </NavLink>
              <NavLink href="/#why-bitcoin" className="px-2.5">
                Why Bitcoin
              </NavLink>
              <NavLink href="/#mission" className="px-2.5">
                Our mission
              </NavLink>
              <NavLink href="/#faq" className="px-2.5">
                FAQ
              </NavLink>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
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

const FOOTER_EXTERNAL_LINK_CLASS =
  "inline-flex items-center hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm";

function FooterLinkSeparator() {
  return (
    <span className="mx-3 text-foreground/25 select-none" aria-hidden="true">
      ·
    </span>
  );
}

/** Keeps a trailing separator on the same flex line as its link when the nav wraps. */
function FooterNavItem({
  children,
  showSeparatorAfter = false,
}: {
  children: ReactNode;
  showSeparatorAfter?: boolean;
}) {
  return (
    <span className="inline-flex max-w-full items-center whitespace-nowrap">
      {children}
      {showSeparatorAfter ? <FooterLinkSeparator /> : null}
    </span>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={cn("mt-auto border-t", SITE_CHROME_SURFACE_CLASS)}>
      <div
        className={cn(
          compact ? ADMIN_SHELL_INNER_CLASS : HOME_SHELL_INNER_CLASS,
          "py-8 text-sm text-muted-foreground"
        )}
      >
        {!compact ? (
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-y-2 text-center"
          >
            <FooterNavItem showSeparatorAfter>
              <InlineNavLink href="/create">Create a page</InlineNavLink>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <InlineNavLink href="/#example">Example</InlineNavLink>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <InlineNavLink href="/#mission">Mission</InlineNavLink>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <InlineNavLink href="/#faq">FAQ</InlineNavLink>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_EXTERNAL_LINK_CLASS}
              >
                GitHub
              </a>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <a
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_EXTERNAL_LINK_CLASS}
              >
                Feedback
              </a>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <a
                href={`mailto:${MAINTAINER_CONTACT_EMAIL}`}
                className={FOOTER_EXTERNAL_LINK_CLASS}
              >
                Partnership
              </a>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <a
                href={MAINTAINER_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_EXTERNAL_LINK_CLASS}
              >
                Built by pSacramento
              </a>
            </FooterNavItem>
            <FooterNavItem showSeparatorAfter>
              <InlineNavLink href="/terms">Terms of service</InlineNavLink>
            </FooterNavItem>
            <FooterNavItem>
              <InlineNavLink href="/privacy">Privacy policy</InlineNavLink>
            </FooterNavItem>
          </nav>
        ) : (
          <p className="text-center">Payments go directly to the recipient wallet.</p>
        )}
      </div>
    </footer>
  );
}
