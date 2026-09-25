"use client";

import { usePathname } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export function AdaptiveSiteHeader() {
  const pathname = usePathname();
  return <SiteHeader compact={pathname.startsWith("/admin")} isHomepage={pathname === "/"} />;
}

export function AdaptiveSiteFooter() {
  const pathname = usePathname();
  return <SiteFooter compact={pathname.startsWith("/admin")} />;
}
