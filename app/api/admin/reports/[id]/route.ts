import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { isAdminConfigured } from "@/lib/crypto";
import {
  deactivatePage,
  getPageReportForAdmin,
  ModerationStateError,
  updatePageReportStatus,
} from "@/lib/db/queries";
import { isAllowedOrigin } from "@/lib/http";
import { parseModerationReason } from "@/lib/moderation";
import { parseReportStatus } from "@/lib/reports";

type Props = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Props) {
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
    const existing = await getPageReportForAdmin(id);
    if (!existing) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      status?: unknown;
      deactivatePage?: unknown;
      moderationReason?: unknown;
    };

    const shouldDeactivate = body.deactivatePage === true;
    if (shouldDeactivate) {
      if (!existing.pageId || existing.pageStatus === "deleted") {
        return NextResponse.json(
          { error: "This reported page has already been deleted." },
          { status: 400 }
        );
      }
      const reason = parseModerationReason(body.moderationReason);
      try {
        await deactivatePage(existing.pageId, reason);
      } catch (error) {
        if (!(error instanceof ModerationStateError)) throw error;
        // Already deactivated — still mark the report actioned.
      }
      const report = await updatePageReportStatus(id, "actioned");
      return NextResponse.json(report);
    }

    const status = parseReportStatus(body.status);
    if (!status) {
      return NextResponse.json({ error: "Select a valid report status." }, { status: 400 });
    }

    const report = await updatePageReportStatus(id, status);
    return NextResponse.json(report);
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
