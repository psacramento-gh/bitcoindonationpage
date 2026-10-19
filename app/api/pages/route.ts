import { NextResponse } from "next/server";
import { assertHumanRequest, BOT_DENIED_MESSAGE } from "@/lib/bot-protection";
import { createPage } from "@/lib/db/queries";
import { isAllowedOrigin } from "@/lib/http";
import { getCurrentLegalVersions } from "@/lib/legal/queries";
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
import { isValidPublicCodeFormat } from "@/lib/slugs";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await assertHumanRequest(request);
    await enforceRateLimit("create", requestIp(request.headers));

    const body = (await request.json()) as {
      draft?: PageDraft;
      editKey?: string;
      acknowledged?: boolean;
      paymentDetailsAcknowledged?: boolean;
      termsAccepted?: boolean;
      termsVersion?: string;
      privacyVersion?: string;
      publicCode?: string;
    };
    if (body.acknowledged !== true) {
      return NextResponse.json(
        {
          error:
            "Confirm that you understand that losing your Edit Key means you can no longer update this page.",
        },
        { status: 400 }
      );
    }
    if (body.paymentDetailsAcknowledged !== true) {
      return NextResponse.json(
        {
          error:
            "Confirm that the payment information you submitted is correct before publishing.",
        },
        { status: 400 }
      );
    }
    const current = await getCurrentLegalVersions();
    if (
      body.termsAccepted !== true ||
      body.termsVersion !== current.termsVersion ||
      body.privacyVersion !== current.privacyVersion
    ) {
      return NextResponse.json(
        {
          error:
            "Accept the Terms of service and Privacy policy before publishing.",
        },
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
    const preferredCode =
      typeof body.publicCode === "string" ? body.publicCode.trim().toLowerCase() : "";
    if (preferredCode && !isValidPublicCodeFormat(preferredCode)) {
      return NextResponse.json({ error: "Invalid public page code." }, { status: 400 });
    }
    const page = await createPage({
      content,
      editKey: body.editKey,
      publicCode: preferredCode || undefined,
      termsVersion: current.termsVersion,
      privacyVersion: current.privacyVersion,
    });
    return NextResponse.json({
      publicCode: page.publicCode,
      slug: page.slug,
      hallmarkIdentity: page.hallmarkIdentity,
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
