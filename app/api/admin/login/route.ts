import { NextResponse } from "next/server";
import { createAdminSession } from "@/lib/admin-session";
import { assertHumanRequest, BOT_DENIED_MESSAGE } from "@/lib/bot-protection";
import { isAdminConfigured, verifyAdminPassword } from "@/lib/crypto";
import { isAllowedOrigin, isVercelDeployment } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    // BotID runs only on Vercel and only before the password is read. A rejected
    // bot does not consume the administrator rate limit. The password check and
    // the database limit still run when BotID is disabled, unavailable, or the
    // app is self-hosted.
    if (isVercelDeployment()) {
      await assertHumanRequest(request);
    }
    await enforceRateLimit("admin", request.headers);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const password =
      typeof body === "object" &&
      body !== null &&
      "password" in body &&
      typeof body.password === "string"
        ? body.password
        : "";
    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Password not recognized." }, { status: 401 });
    }
    await createAdminSession();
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
