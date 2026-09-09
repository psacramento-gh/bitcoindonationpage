import { NextResponse } from "next/server";
import { destroyAdminSession } from "@/lib/admin-session";
import { isAdminConfigured } from "@/lib/crypto";
import { isAllowedOrigin } from "@/lib/http";

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
