import { NextResponse } from "next/server";
import { deletePage, updatePage } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { logManageStage, vercelRequestId } from "@/lib/manage/request-log";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { destroyCurrentSession, getAuthenticatedPage } from "@/lib/session";
import { draftToContent, pageToDraft, type PageDraft } from "@/lib/types";
import {
  firstError,
  mergeFieldErrors,
  validateDraftPaymentMethods,
  validatePageContent,
} from "@/lib/validation";

function elapsedMs(start: number): number {
  return Date.now() - start;
}

export async function GET(request: Request) {
  const started = Date.now();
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
    logManageStage(request, "reconcile_read", {
      durationMs: elapsedMs(started),
    });
    return NextResponse.json({
      publicCode: page.publicCode,
      slug: page.slug,
      updatedAt: page.updatedAt.toISOString(),
      draft: pageToDraft(page),
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    logManageStage(request, "reconcile_read_error", {
      durationMs: elapsedMs(started),
      requestId: vercelRequestId(request),
    });
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const started = Date.now();
  let stage = "start";
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    stage = "rate_limit";
    await enforceRateLimit("mutate", requestIp(request.headers));
    stage = "auth";
    const page = await getAuthenticatedPage();
    if (!page) {
      return NextResponse.json(
        { error: "Your editing session has expired. Enter your Edit Key again." },
        { status: 401 }
      );
    }
    stage = "parse";
    const body = (await request.json()) as { draft?: PageDraft };
    if (!body.draft) {
      return NextResponse.json({ error: "Page details are required." }, { status: 400 });
    }
    stage = "validate";
    const content = draftToContent(body.draft);
    const errors = mergeFieldErrors(
      validatePageContent(content),
      validateDraftPaymentMethods(body.draft)
    );
    const message = firstError(errors);
    if (message) {
      return NextResponse.json({ error: message, errors }, { status: 400 });
    }
    stage = "update";
    const updated = await updatePage(page.id, content);
    logManageStage(request, "patch_success", {
      durationMs: elapsedMs(started),
    });
    return NextResponse.json({
      publicCode: updated.publicCode,
      slug: updated.slug,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    logManageStage(request, "patch_error", {
      stage,
      durationMs: elapsedMs(started),
      errorName: error instanceof Error ? error.name : "unknown",
    });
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