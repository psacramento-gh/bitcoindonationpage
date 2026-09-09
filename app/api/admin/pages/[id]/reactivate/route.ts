import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { isAdminConfigured } from "@/lib/crypto";
import { ModerationStateError, reactivatePage } from "@/lib/db/queries";
import { isAllowedOrigin } from "@/lib/http";

type Props = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: Props) {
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
    const { id } = await params;
    const page = await reactivatePage(id);
    return NextResponse.json({ id: page.id, status: page.status });
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }
    if (error instanceof ModerationStateError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
