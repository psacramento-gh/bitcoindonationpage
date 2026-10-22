"use client";

import { usePathname } from "next/navigation";
import {
  SiteFooter,
  SiteHeader,
  type SiteHeaderMode,
} from "@/components/site-chrome";
import { isPublicDonationPathname } from "@/lib/page-urls";

function headerModeForPathname(pathname: string): SiteHeaderMode {
  if (pathname.startsWith("/admin")) return "admin";
  if (isPublicDonationPathname(pathname)) return "donation";
  return "full";
}

export function AdaptiveSiteHeader() {
  const pathname = usePathname();
  return <SiteHeader mode={headerModeForPathname(pathname)} />;
}

export function AdaptiveSiteFooter() {
  const pathname = usePathname();
  return <SiteFooter compact={pathname.startsWith("/admin")} />;
}
