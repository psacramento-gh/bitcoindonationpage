import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { isAdminConfigured } from "@/lib/crypto";
import { isAllowedOrigin } from "@/lib/http";
import { formatLegalPublishedAt } from "@/lib/legal/format";
import {
  listLegalDocuments,
  publishLegalDocument,
} from "@/lib/legal/queries";
import { isLegalDocumentKind } from "@/lib/legal/types";

export async function GET(request: Request) {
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

    const [terms, privacy] = await Promise.all([
      listLegalDocuments("terms"),
      listLegalDocuments("privacy"),
    ]);

    return NextResponse.json({
      terms: terms.map((doc) => ({
        version: doc.version,
        publishedAt: doc.publishedAt.toISOString(),
        publishedAtLabel: formatLegalPublishedAt(doc.publishedAt),
        bodyMarkdown: doc.bodyMarkdown,
      })),
      privacy: privacy.map((doc) => ({
        version: doc.version,
        publishedAt: doc.publishedAt.toISOString(),
        publishedAtLabel: formatLegalPublishedAt(doc.publishedAt),
        bodyMarkdown: doc.bodyMarkdown,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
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

    const body = (await request.json().catch(() => ({}))) as {
      kind?: unknown;
      bodyMarkdown?: unknown;
    };
    if (typeof body.kind !== "string" || !isLegalDocumentKind(body.kind)) {
      return NextResponse.json({ error: "Invalid document kind." }, { status: 400 });
    }
    if (typeof body.bodyMarkdown !== "string") {
      return NextResponse.json({ error: "Document body is required." }, { status: 400 });
    }

    const doc = await publishLegalDocument(body.kind, body.bodyMarkdown);
    return NextResponse.json({
      kind: doc.kind,
      version: doc.version,
      publishedAt: doc.publishedAt.toISOString(),
      publishedAtLabel: formatLegalPublishedAt(doc.publishedAt),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
