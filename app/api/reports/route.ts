import { NextResponse } from "next/server";
import { assertHumanRequest, BOT_DENIED_MESSAGE } from "@/lib/bot-protection";
import { createPageReport, getPageByPublicCode } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { isPagePastDeletionDeadline } from "@/lib/page-lifecycle";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import {
  normalizeIdentityProofUrl,
  normalizeReportDescription,
  normalizeReportEmail,
  parseReportReason,
} from "@/lib/reports";
import { isValidPublicCodeFormat } from "@/lib/slugs";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await assertHumanRequest(request);
    await enforceRateLimit("report", requestIp(request.headers));

    const body = (await request.json()) as {
      publicCode?: unknown;
      reason?: unknown;
      description?: unknown;
      reporterEmail?: unknown;
      identityProofUrl?: unknown;
    };

    const publicCode =
      typeof body.publicCode === "string" ? body.publicCode.trim().toLowerCase() : "";
    if (!publicCode || !isValidPublicCodeFormat(publicCode)) {
      return NextResponse.json({ error: "A valid page code is required." }, { status: 400 });
    }

    const page = await getPageByPublicCode(publicCode);
    if (!page || isPagePastDeletionDeadline(page)) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    const reason = parseReportReason(body.reason);
    if (!reason) {
      return NextResponse.json({ error: "Select a report reason." }, { status: 400 });
    }

    const description = normalizeReportDescription(body.description);
    if (!description) {
      return NextResponse.json(
        { error: "Add a short description of the problem." },
        { status: 400 }
      );
    }

    const reporterEmailRaw =
      typeof body.reporterEmail === "string" ? body.reporterEmail.trim() : "";
    let reporterEmail: string | null = null;
    if (reporterEmailRaw) {
      reporterEmail = normalizeReportEmail(reporterEmailRaw);
      if (!reporterEmail) {
        return NextResponse.json(
          { error: "Enter a valid email address, or leave it blank." },
          { status: 400 }
        );
      }
    }

    let identityProofUrl: string | null = null;
    if (reason === "impersonation") {
      const identityProofRaw =
        typeof body.identityProofUrl === "string" ? body.identityProofUrl.trim() : "";
      if (identityProofRaw) {
        identityProofUrl = normalizeIdentityProofUrl(identityProofRaw);
        if (!identityProofUrl) {
          return NextResponse.json(
            {
              error:
                "Enter a valid http(s) URL for the identity proof, or leave it blank.",
            },
            { status: 400 }
          );
        }
      }
    }

    const report = await createPageReport({
      pageId: page.id,
      pagePublicCode: page.publicCode,
      pageSlug: page.slug,
      pageTitle: page.title,
      reason,
      description,
      reporterEmail,
      identityProofUrl,
    });

    return NextResponse.json({
      id: report.id,
      referenceId: report.id,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof Error && error.name === "BotDeniedError") {
      return NextResponse.json({ error: BOT_DENIED_MESSAGE }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
