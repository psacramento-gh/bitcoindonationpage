import { NextResponse } from "next/server";
import {
  getLinkVerificationRow,
  markGithubLinkUnverified,
  markGithubLinkVerified,
  prepareGithubLinkVerification,
  touchGithubLinkCheckAttempt,
} from "@/lib/db/queries";
import { checkGithubProfileProof } from "@/lib/link-verification/github-check";
import {
  canonicalGithubProfileUrl,
  isVerifiableGithubProfileUrl,
} from "@/lib/link-verification/github-profile";
import { isAllowedOrigin, publicPageUrl, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { getAuthenticatedPage } from "@/lib/session";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("verify", requestIp(request.headers));
    const page = await getAuthenticatedPage();
    if (!page) {
      return NextResponse.json(
        { error: "Your editing session has expired. Enter your Edit Key again." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { url?: string };
    const url = typeof body.url === "string" ? body.url.trim() : "";
    if (!url || !isVerifiableGithubProfileUrl(url)) {
      return NextResponse.json(
        {
          error:
            "Only personal GitHub profile URLs can be verified (for example https://github.com/username).",
        },
        { status: 400 }
      );
    }

    const canonical = canonicalGithubProfileUrl(url);
    const savedOnPage = page.links.some(
      (link) => canonicalGithubProfileUrl(link.url) === canonical
    );
    if (!savedOnPage) {
      return NextResponse.json(
        {
          error: "Save this GitHub link on your page first, then verify it.",
        },
        { status: 400 }
      );
    }

    let row = canonical
      ? await getLinkVerificationRow({
          pageId: page.id,
          provider: "github",
          linkUrl: canonical,
        })
      : null;
    if (!row) {
      await prepareGithubLinkVerification({
        pageId: page.id,
        publicCode: page.publicCode,
        linkUrl: url,
      });
      row = canonical
        ? await getLinkVerificationRow({
            pageId: page.id,
            provider: "github",
            linkUrl: canonical,
          })
        : null;
    }
    if (!row) {
      return NextResponse.json(
        { error: "Could not prepare verification for this link." },
        { status: 500 }
      );
    }

    const result = await checkGithubProfileProof({
      url,
      expectedPageUrl: publicPageUrl(page.publicCode, page.slug),
      proofToken: row.proofToken,
    });

    if (!result.ok) {
      const verification = result.conclusive
        ? await markGithubLinkUnverified({
            pageId: page.id,
            linkUrl: url,
            error: result.error,
          })
        : await touchGithubLinkCheckAttempt({
            pageId: page.id,
            linkUrl: url,
            error: result.error,
          });
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          conclusive: result.conclusive,
          verification,
        },
        { status: result.conclusive ? 400 : 503 }
      );
    }

    const verification = await markGithubLinkVerified({
      pageId: page.id,
      linkUrl: result.canonicalUrl,
      method: result.method,
      subjectId: result.subjectId,
      subjectLogin: result.subjectLogin,
    });

    return NextResponse.json({ ok: true, verification });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
