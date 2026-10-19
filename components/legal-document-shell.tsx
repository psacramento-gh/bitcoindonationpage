import Link from "next/link";
import type { ReactNode } from "react";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { formatLegalPublishedAt } from "@/lib/legal/format";
import { privacyPath, termsPath } from "@/lib/legal/paths";
import type { LegalDocumentKind } from "@/lib/legal/types";

export function LegalDocumentShell({
  kind,
  version,
  currentVersion,
  publishedAt,
  children,
  gapClassName = "gap-8",
}: {
  kind: LegalDocumentKind;
  version: string;
  currentVersion: string;
  publishedAt: Date;
  children: ReactNode;
  gapClassName?: string;
}) {
  const isCurrent = version === currentVersion;
  const currentHref = kind === "terms" ? termsPath() : privacyPath();

  return (
    <article className={`${SHELL_INNER_CLASS} grid ${gapClassName} text-sm leading-6`}>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Version {version}</span>
        {isCurrent ? (
          <span> · current</span>
        ) : (
          <>
            {" "}
            · archived text accepted under this version.{" "}
            <Link
              href={currentHref}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              View current version
            </Link>
          </>
        )}
        <span> · Updated {formatLegalPublishedAt(publishedAt)}</span>
      </p>
      {children}
    </article>
  );
}
