import { NextResponse } from "next/server";
import { assertHumanRequest } from "@/lib/bot-protection";
import { createPage, isSlugAvailable, SlugTakenError } from "@/lib/db/queries";
import { isAllowedOrigin } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { requestIp } from "@/lib/http";
import { draftToContent, type PageDraft } from "@/lib/types";
import {
  firstError,
  mergeFieldErrors,
  validateDraftPaymentMethods,
  validatePageContent,
} from "@/lib/validation";
import { looksLikeEditKey } from "@/lib/crypto";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await assertHumanRequest();
    await enforceRateLimit("create", requestIp(request.headers));

    const body = (await request.json()) as {
      draft?: PageDraft;
      editKey?: string;
      acknowledged?: boolean;
    };
    if (!body.acknowledged) {
      return NextResponse.json(
        { error: "Confirm that you understand the Edit Key cannot be recovered." },
        { status: 400 }
      );
    }
    if (!body.editKey || !looksLikeEditKey(body.editKey)) {
      return NextResponse.json({ error: "Edit Key not recognized." }, { status: 400 });
    }
    if (!body.draft) {
      return NextResponse.json({ error: "Page details are required." }, { status: 400 });
    }
    const content = draftToContent(body.draft);
    const errors = mergeFieldErrors(
      validatePageContent(content),
      validateDraftPaymentMethods(body.draft)
    );
    const message = firstError(errors);
    if (message) {
      return NextResponse.json({ error: message, errors }, { status: 400 });
    }
    if (!(await isSlugAvailable(content.slug))) {
      return NextResponse.json(
        { error: "That URL is already in use. Choose a different slug.", errors: { slug: "That URL is already in use. Choose a different slug." } },
        { status: 409 }
      );
    }
    const page = await createPage({ content, editKey: body.editKey });
    return NextResponse.json({
      slug: page.slug,
      hallmarkIdentity: page.hallmarkIdentity,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof SlugTakenError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.name === "BotDeniedError") {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
