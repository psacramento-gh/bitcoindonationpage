import { NextResponse } from "next/server";
import { confirmPaymentDetails, PageLifecycleError } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { getAuthenticatedPage } from "@/lib/session";

export async function POST(request: Request) {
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
    // Confirmation always applies to the persisted page. Clients must save
    // unsaved draft edits before calling this endpoint.
    const updated = await confirmPaymentDetails(page.id);
    return NextResponse.json({
      paymentDetailsConfirmedAt: updated.paymentDetailsConfirmedAt?.toISOString() ?? null,
      confirmationDueAt: updated.confirmationDueAt?.toISOString() ?? null,
      deleteAfterAt: updated.deleteAfterAt?.toISOString() ?? null,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof PageLifecycleError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.name === "NotFoundError") {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
