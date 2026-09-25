"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function LinkPendingDot() {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={cn("link-pending-dot ml-1.5 size-1.5 shrink-0 rounded-full bg-primary", pending && "is-pending")}
    />
  );
}

type NavLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  target?: string;
  rel?: string;
};

export function NavLink({ href, children, className, target, rel }: NavLinkProps) {
  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      className={cn(
        "inline-flex h-11 items-center text-sm text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {children}
      <LinkPendingDot />
    </Link>
  );
}

export function InlineNavLink({ href, children, className, target, rel }: NavLinkProps) {
  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      className={cn("inline-flex items-center hover:text-foreground", className)}
    >
      {children}
      <LinkPendingDot />
    </Link>
  );
}
