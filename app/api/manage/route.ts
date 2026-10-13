import { NextResponse } from "next/server";
import { deletePage, isSlugAvailable, SlugTakenError, updatePage } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { destroyCurrentSession, getAuthenticatedPage } from "@/lib/session";
import { draftToContent, type PageDraft } from "@/lib/types";
import {
  firstError,
  mergeFieldErrors,
  validateDraftPaymentMethods,
  validatePageContent,
} from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("mutate", requestIp(request.headers));
    const page = await getAuthenticatedPage();
    if (!page) {
      return NextResponse.json(
        { error: "Your editing session has expired. Enter your Edit Key again." },
        { status: 401 }
      );
    }
    const body = (await request.json()) as { draft?: PageDraft };
    if (!body.draft) {
      return NextResponse.json({ error: "Page details are required." }, { status: 400 });
    }
    const content = draftToContent(body.draft);
    const errors = mergeFieldErrors(
      validatePageContent(content, { currentSlug: page.slug }),
      validateDraftPaymentMethods(body.draft)
    );
    const message = firstError(errors);
    if (message) {
      return NextResponse.json({ error: message, errors }, { status: 400 });
    }
    if (content.slug !== page.slug && !(await isSlugAvailable(content.slug, page.id))) {
      return NextResponse.json(
        {
          error: "That URL is already in use. Choose a different slug.",
          errors: { slug: "That URL is already in use. Choose a different slug." },
        },
        { status: 409 }
      );
    }
    const updated = await updatePage(page.id, content);
    return NextResponse.json({ slug: updated.slug });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof SlugTakenError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("mutate", requestIp(request.headers));
    const page = await getAuthenticatedPage();
    if (!page) {
      return NextResponse.json(
        { error: "Your editing session has expired. Enter your Edit Key again." },
        { status: 401 }
      );
    }
    const body = (await request.json()) as { slug?: string };
    if (body.slug !== page.slug) {
      return NextResponse.json(
        { error: "Type the current slug to confirm deletion." },
        { status: 400 }
      );
    }
    await deletePage(page.id);
    await destroyCurrentSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
