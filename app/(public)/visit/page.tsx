import { redirect } from "next/navigation";
import { VisitForm } from "@/components/manage-form";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { SESSION_TTL_DAYS } from "@/lib/constants";
import { publicPageMetadata } from "@/lib/site-metadata";
import { getAuthenticatedPage } from "@/lib/session";

export const metadata = publicPageMetadata({
  title: "Edit a donation page",
  pathname: "/visit",
  robots: { index: false, follow: false },
});

export const dynamic = "force-dynamic";

export default async function VisitPage() {
  const page = await getAuthenticatedPage();
  if (page) redirect("/manage");
  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-4">
        <VisitForm />
        <p className="text-sm text-muted-foreground">
          Successful access creates a {SESSION_TTL_DAYS}-day session in this browser. The Edit Key itself is not
          stored.
        </p>
      </div>
    </div>
  );
}
