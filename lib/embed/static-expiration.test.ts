import { describe, expect, it } from "vitest";
import type { EmbedSnapshot } from "@/lib/embed/types";

function isSnapshotExpired(snapshot: EmbedSnapshot, nowMs: number): boolean {
  if (!snapshot.confirmationDueAt) return false;
  const due = Date.parse(snapshot.confirmationDueAt);
  if (!Number.isFinite(due)) return false;
  return due <= nowMs;
}

describe("static embed expiration", () => {
  const methods = [{ id: "lightning" as const, value: "me@example.com" }];

  it("keeps payment methods before the embedded confirmation deadline", () => {
    const snapshot: EmbedSnapshot = {
      v: 1,
      methods,
      confirmationDueAt: "2027-10-18T00:00:00.000Z",
      paymentDetailsConfirmedAt: "2026-10-18T00:00:00.000Z",
    };
    expect(isSnapshotExpired(snapshot, Date.parse("2027-10-17T23:59:59.000Z"))).toBe(
      false
    );
  });

  it("hides payment methods at the embedded confirmation deadline", () => {
    const snapshot: EmbedSnapshot = {
      v: 1,
      methods,
      confirmationDueAt: "2027-10-18T00:00:00.000Z",
    };
    expect(isSnapshotExpired(snapshot, Date.parse("2027-10-18T00:00:00.000Z"))).toBe(
      true
    );
  });

  it("does not expire legacy snapshots without a deadline", () => {
    const snapshot: EmbedSnapshot = { v: 1, methods };
    expect(isSnapshotExpired(snapshot, Date.parse("2030-01-01T00:00:00.000Z"))).toBe(
      false
    );
  });
});
