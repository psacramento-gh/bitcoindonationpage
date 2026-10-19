import type { Metadata } from "next";
import Link from "next/link";
import { AdminLegalEditor } from "@/components/admin-legal-editor";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminSession } from "@/lib/admin-session";
import { formatLegalPublishedAt } from "@/lib/legal/format";
import { legalPath } from "@/lib/legal/paths";
import { listLegalDocuments } from "@/lib/legal/queries";
import type { LegalDocument, LegalDocumentKind } from "@/lib/legal/types";

export const metadata: Metadata = {
  title: "Legal documents",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function nextVersionFrom(docs: LegalDocument[]): string {
  const current = docs[0]?.version;
  if (!current) return "1";
  const parsed = Number.parseInt(current, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? String(parsed + 1) : "1";
}

function LegalKindSection({
  kind,
  docs,
}: {
  kind: LegalDocumentKind;
  docs: LegalDocument[];
}) {
  const title = kind === "terms" ? "Terms of service" : "Privacy policy";
  const current = docs[0] ?? null;
  const initialMarkdown = current?.bodyMarkdown ?? "";

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2 text-sm">
          <p>
            <span className="text-muted-foreground">Current version: </span>
            {current ? (
              <>
                <span className="font-medium">{current.version}</span>
                <span className="text-muted-foreground">
                  {" "}
                  · Updated {formatLegalPublishedAt(current.publishedAt)}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">None</span>
            )}
          </p>
        </div>

        <div className="grid gap-2">
          <h3 className="text-sm font-medium">Version history</h3>
          {docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No versions yet.</p>
          ) : (
            <ul className="grid gap-2 text-sm">
              {docs.map((doc) => (
                <li
                  key={`${kind}-${doc.version}`}
                  className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                >
                  <span className="font-medium">Version {doc.version}</span>
                  <span className="text-muted-foreground">
                    {formatLegalPublishedAt(doc.publishedAt)}
                  </span>
                  {doc === current ? (
                    <span className="text-muted-foreground">current</span>
                  ) : null}
                  <Link
                    href={legalPath(kind, doc.version)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <AdminLegalEditor
          key={`${kind}-${nextVersionFrom(docs)}`}
          kind={kind}
          initialMarkdown={initialMarkdown}
          nextVersion={nextVersionFrom(docs)}
        />
      </CardContent>
    </Card>
  );
}

export default async function AdminLegalPage() {
  await requireAdminSession();
  const [terms, privacy] = await Promise.all([
    listLegalDocuments("terms"),
    listLegalDocuments("privacy"),
  ]);

  return (
    <div className="grid gap-6">
      <h1 className={PAGE_TITLE_CLASS}>Legal documents</h1>
      <p className="text-sm text-muted-foreground">
        Publish a new immutable version of the Terms of service or Privacy policy.
        Older versions stay available for pages that accepted them.
      </p>
      <LegalKindSection kind="terms" docs={terms} />
      <LegalKindSection kind="privacy" docs={privacy} />
    </div>
  );
}
