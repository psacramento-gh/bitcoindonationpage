import type { Metadata } from "next";
import Link from "next/link";
import { ReportPageForm } from "@/components/report-page-form";
import { PAGE_TITLE_CLASS, SHELL_INNER_CLASS } from "@/components/site-chrome";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { APP_NAME } from "@/lib/constants";
import { getPageByPublicCode } from "@/lib/db/queries";
import { isPageDeactivated } from "@/lib/moderation";
import {
  isPagePastDeletionDeadline,
  isPagePubliclyAvailable,
} from "@/lib/page-lifecycle";
import { ABUSE_CONTACT_EMAIL } from "@/lib/reports";
import { publicPageMetadata } from "@/lib/site-metadata";
import { isValidPublicCodeFormat } from "@/lib/slugs";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ code?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return publicPageMetadata({
    title: "Report this page",
    description: `Report a ${APP_NAME} donation page for Terms of service violations, impersonation, or abuse.`,
    pathname: "/report",
    robots: { index: false, follow: false },
  });
}

export default async function ReportPage({ searchParams }: Props) {
  const params = await searchParams;
  const code = params.code?.trim().toLowerCase() ?? "";

  if (!code || !isValidPublicCodeFormat(code)) {
    return (
      <div className={SHELL_INNER_CLASS}>
        <div className="grid gap-6">
          <h1 className={PAGE_TITLE_CLASS}>Report this page</h1>
          <Alert>
            <AlertTitle>Open a report from a donation page</AlertTitle>
            <AlertDescription className="grid gap-3">
              <p>
                To report a specific donation page, use the{" "}
                <span className="font-medium text-foreground">Report this page</span> link on that
                page. This form is not a general contact inbox.
              </p>
              <p>
                For urgent cases you can email{" "}
                <a
                  href={`mailto:${ABUSE_CONTACT_EMAIL}`}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {ABUSE_CONTACT_EMAIL}
                </a>
                .
              </p>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const page = await getPageByPublicCode(code);
  if (!page || isPagePastDeletionDeadline(page)) {
    return (
      <div className={SHELL_INNER_CLASS}>
        <div className="grid gap-6">
          <h1 className={PAGE_TITLE_CLASS}>Report this page</h1>
          <Alert>
            <AlertTitle>Page not found</AlertTitle>
            <AlertDescription>
              That page code does not match a page that can be reported. Check the link and try
              again, or email{" "}
              <a
                href={`mailto:${ABUSE_CONTACT_EMAIL}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {ABUSE_CONTACT_EMAIL}
              </a>
              .
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const unavailable =
    isPageDeactivated(page.status) || !isPagePubliclyAvailable(page);

  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <h1 className={PAGE_TITLE_CLASS}>Report this page</h1>
          <p className="text-sm text-muted-foreground">
            Use this form to report Terms of service violations, impersonation, scams, or other
            criminal activity on this donation page.
          </p>
          {unavailable ? (
            <p className="text-sm text-muted-foreground">
              This page is already unavailable to visitors. You can still submit a report so the
              operator has a record.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              <Link
                href={`/${page.publicCode}/${page.slug}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Back to the donation page
              </Link>
            </p>
          )}
        </div>
        <ReportPageForm
          publicCode={page.publicCode}
          slug={page.slug}
          title={unavailable ? `Page ${page.publicCode}` : page.title}
        />
      </div>
    </div>
  );
}
