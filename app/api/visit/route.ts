import { NextResponse } from "next/server";
import { assertHumanRequest, BOT_DENIED_MESSAGE } from "@/lib/bot-protection";
import { editKeyVerifier } from "@/lib/crypto";
import { getPageByVerifier } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { createAuthenticatedSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await assertHumanRequest(request);
    await enforceRateLimit("visit", requestIp(request.headers));
    const body = (await request.json()) as { editKey?: string };
    const editKey = body.editKey?.trim() ?? "";
    const page = editKey ? await getPageByVerifier(editKeyVerifier(editKey)) : null;
    if (!page) {
      return NextResponse.json({ error: "Edit Key not recognized." }, { status: 401 });
    }
    await createAuthenticatedSession(page.id);
    return NextResponse.json({ ok: true });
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
