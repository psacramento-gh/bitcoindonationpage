import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { isAdminConfigured } from "@/lib/crypto";
import { bulkDeactivatePages, bulkReactivatePages } from "@/lib/db/queries";
import { isAllowedOrigin } from "@/lib/http";

type BulkBody = {
  action?: unknown;
  ids?: unknown;
};

function parseIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length === 0) return null;
    ids.push(item);
  }
  return ids;
}

export async function POST(request: Request) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as BulkBody;
    const action = body.action;
    const ids = parseIds(body.ids);
    if ((action !== "activate" && action !== "deactivate") || !ids) {
      return NextResponse.json({ error: "Invalid bulk moderation request." }, { status: 400 });
    }

    const result =
      action === "deactivate" ? await bulkDeactivatePages(ids) : await bulkReactivatePages(ids);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
