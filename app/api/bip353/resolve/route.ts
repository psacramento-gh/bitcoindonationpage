import { NextResponse } from "next/server";
import { resolveBip353Bolt12Offer } from "@/lib/bip353";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("bip353", requestIp(request.headers));

    const body = (await request.json()) as { address?: string };
    const address = typeof body.address === "string" ? body.address : "";
    const result = await resolveBip353Bolt12Offer(address);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({
      address: result.address,
      offer: result.offer,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    return NextResponse.json(
      { error: "Could not resolve this address. Please try again." },
      { status: 500 }
    );
  }
}
