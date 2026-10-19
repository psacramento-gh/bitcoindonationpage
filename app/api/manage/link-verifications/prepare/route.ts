import { NextResponse } from "next/server";
import { prepareGithubLinkVerification } from "@/lib/db/queries";
import {
  canonicalGithubProfileUrl,
  isVerifiableGithubProfileUrl,
} from "@/lib/link-verification/github-profile";
import { GITHUB_PROOF_GIST_FILENAME } from "@/lib/link-verification/tokens";
import { isAllowedOrigin, requestIp } from "@/lib/http";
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
    if (!url) {
      return NextResponse.json({ error: "A link URL is required." }, { status: 400 });
    }
    if (!isVerifiableGithubProfileUrl(url)) {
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

    const verification = await prepareGithubLinkVerification({
      pageId: page.id,
      publicCode: page.publicCode,
      linkUrl: url,
    });

    return NextResponse.json({
      verification,
      instructions: {
        token: verification.proofToken,
        gistFilename: GITHUB_PROOF_GIST_FILENAME,
        steps: [
          `Create a public GitHub gist whose file is named ${GITHUB_PROOF_GIST_FILENAME} (or ${GITHUB_PROOF_GIST_FILENAME}.txt) and paste this exact token as the file contents.`,
          "Alternatively, put the same token in your GitHub profile bio, or in your profile README (the special username/username repository).",
          "Click Check now. We look up only the personal account in this link — organization and repository URLs cannot be verified.",
        ],
      },
    });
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
