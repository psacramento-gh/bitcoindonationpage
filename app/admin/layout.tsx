import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAdminConfigured } from "@/lib/crypto";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAdminConfigured()) notFound();
  return <div className="mx-auto w-full max-w-6xl px-4">{children}</div>;
}
