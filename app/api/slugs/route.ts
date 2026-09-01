import { NextResponse } from "next/server";
import { isSlugAvailable } from "@/lib/db/queries";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { slugFormatError } from "@/lib/slugs";

export async function GET(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("slug", requestIp(request.headers));
    const slug = new URL(request.url).searchParams.get("slug") ?? "";
    const formatError = slugFormatError(slug);
    if (formatError) {
      return NextResponse.json({ available: false, error: formatError });
    }
    const available = await isSlugAvailable(slug);
    return NextResponse.json({
      available,
      error: available ? null : "That URL is already in use. Choose a different slug.",
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    return NextResponse.json(
      { error: "Unable to check that URL right now." },
      { status: 500 }
    );
  }
}
