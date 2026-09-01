import { NextResponse } from "next/server";
import { isAllowedOrigin } from "@/lib/http";
import { destroyCurrentSession } from "@/lib/session";

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
