import { NextResponse } from "next/server";
import { recheckDueGithubLinkVerifications } from "@/lib/link-verification/recheck";

const BATCH_SIZE = 40;
const MAX_BATCHES = 10;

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
  let checked = 0;
  let downgraded = 0;
  let stillVerified = 0;
  let inconclusive = 0;
  let batches = 0;

  try {
    for (let i = 0; i < MAX_BATCHES; i += 1) {
      const result = await recheckDueGithubLinkVerifications({
        now,
        limit: BATCH_SIZE,
      });
      batches += 1;
      checked += result.checked;
      downgraded += result.downgraded;
      stillVerified += result.stillVerified;
      inconclusive += result.inconclusive;
      if (result.attempted === 0) break;
      if (result.attempted < BATCH_SIZE) break;
    }

    return NextResponse.json({
      ok: true,
      checked,
      downgraded,
      stillVerified,
      inconclusive,
      batches,
      ranAt: now.toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Link verification recheck failed.",
        checked,
        downgraded,
        stillVerified,
        inconclusive,
        batches,
      },
      { status: 500 }
    );
  }
}
