import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ManageForm } from "@/components/manage-form";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { appBaseUrl } from "@/lib/http";
import { getAuthenticatedPage } from "@/lib/session";

export const metadata: Metadata = {
  title: "Manage donation page",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ManagePage() {
  const page = await getAuthenticatedPage();
  if (!page) redirect("/visit");
  return (
    <div className={SHELL_INNER_CLASS}>
      <ManageForm page={page} baseUrl={appBaseUrl()} />
    </div>
  );
}
