import { NextResponse } from "next/server";
import { isAllowedOrigin, requestIp } from "@/lib/http";
import { resolvePaynym } from "@/lib/paynym";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { validateBip47PaymentCode } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await enforceRateLimit("paynym", requestIp(request.headers));

    const body = (await request.json()) as { paynym?: string };
    const paynym = typeof body.paynym === "string" ? body.paynym : "";
    const result = await resolvePaynym(paynym, {
      isValidPaymentCode: (code) => validateBip47PaymentCode(code).ok,
    });
    if (!result.ok) {
      const status = result.reason === "unavailable" ? 503 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }
    return NextResponse.json({
      paynym: result.paynym,
      paymentCode: result.paymentCode,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    return NextResponse.json(
      {
        error:
          "PayNym lookup is temporarily unavailable. You can still paste the BIP47 payment code directly.",
      },
      { status: 500 }
    );
  }
}
