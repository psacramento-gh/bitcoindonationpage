"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function LinkPendingDot() {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={cn("link-pending-dot ml-2 size-1.5 shrink-0 rounded-full bg-current", pending && "is-pending")}
    />
  );
}

type CtaLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "default" | "outline";
  className?: string;
};

export function CtaLink({ href, children, variant = "default", className }: CtaLinkProps) {
  return (
    <Button nativeButton={false} render={<Link href={href} />} variant={variant} className={cn("h-11 px-4", className)}>
      {children}
      <LinkPendingDot />
    </Button>
  );
}
