import { redirect } from "next/navigation";
import { ManageForm } from "@/components/manage-form";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { listLinkVerificationsForManage } from "@/lib/db/queries";
import { currentAppBaseUrl } from "@/lib/http";
import { publicPageMetadata } from "@/lib/site-metadata";
import { getAuthenticatedPage } from "@/lib/session";

export const metadata = publicPageMetadata({
  title: "Manage donation page",
  pathname: "/manage",
  robots: { index: false, follow: false },
});

export const dynamic = "force-dynamic";

export default async function ManagePage() {
  const page = await getAuthenticatedPage();
  if (!page) redirect("/visit");
  const baseUrl = await currentAppBaseUrl();
  const verifications = await listLinkVerificationsForManage(page.id);
  return (
    <div className={SHELL_INNER_CLASS}>
      <ManageForm
        page={page}
        baseUrl={baseUrl}
        initialVerifications={verifications}
      />
    </div>
  );
}
