import Link from "next/link";
import type { ReactNode } from "react";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import {
  currentLegalVersion,
  privacyPath,
  termsPath,
  type LegalVersion,
} from "@/lib/legal";

export function LegalDocumentShell({
  kind,
  version,
  children,
  gapClassName = "gap-8",
}: {
  kind: "terms" | "privacy";
  version: LegalVersion;
  children: ReactNode;
  gapClassName?: string;
}) {
  const current = currentLegalVersion();
  const isCurrent = version === current;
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
      </p>
      {children}
    </article>
  );
}
