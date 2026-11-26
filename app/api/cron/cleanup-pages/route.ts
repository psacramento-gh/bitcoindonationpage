import { NextResponse } from "next/server";
import { deletePagesPastDeletionDeadline } from "@/lib/db/queries";
import { pruneRateLimits } from "@/lib/rate-limit";

const BATCH_SIZE = 100;
const MAX_BATCHES = 50;

function isAuthorizedCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (!header) return false;
  return header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const now = new Date();
  let deleted = 0;
  let batches = 0;
  let lastAttempted = 0;

  try {
    for (let i = 0; i < MAX_BATCHES; i += 1) {
      const result = await deletePagesPastDeletionDeadline({
        now,
        limit: BATCH_SIZE,
      });
      batches += 1;
      deleted += result.deleted;
      lastAttempted = result.attempted;
      if (result.attempted === 0) break;
      if (result.deleted < BATCH_SIZE) break;
    }

    await pruneRateLimits();

    return NextResponse.json({
      ok: true,
      deleted,
      batches,
      attemptedLastBatch: lastAttempted,
      ranAt: now.toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Cleanup failed.",
        deleted,
        batches,
      },
      { status: 500 }
    );
  }
}
