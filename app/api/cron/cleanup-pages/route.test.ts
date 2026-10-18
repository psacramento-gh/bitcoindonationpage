import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/queries", () => ({
  deletePagesPastDeletionDeadline: vi.fn(async () => ({ deleted: 0, attempted: 0 })),
}));

import { deletePagesPastDeletionDeadline } from "@/lib/db/queries";
import { GET } from "@/app/api/cron/cleanup-pages/route";

describe("cleanup-pages cron auth", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("rejects unauthorized requests", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    const response = await GET(new Request("http://localhost/api/cron/cleanup-pages"));
    expect(response.status).toBe(401);
    expect(deletePagesPastDeletionDeadline).not.toHaveBeenCalled();
  });

  it("fails closed when CRON_SECRET is missing", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const response = await GET(
      new Request("http://localhost/api/cron/cleanup-pages", {
        headers: { authorization: "Bearer anything" },
      })
    );
    expect(response.status).toBe(401);
    expect(deletePagesPastDeletionDeadline).not.toHaveBeenCalled();
  });

  it("runs cleanup for authorized requests", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.mocked(deletePagesPastDeletionDeadline).mockResolvedValueOnce({
      deleted: 2,
      attempted: 2,
    });
    const response = await GET(
      new Request("http://localhost/api/cron/cleanup-pages", {
        headers: { authorization: "Bearer test-secret" },
      })
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { deleted: number; ok: boolean };
    expect(body.ok).toBe(true);
    expect(body.deleted).toBe(2);
    expect(deletePagesPastDeletionDeadline).toHaveBeenCalled();
  });
});
