import { describe, expect, it } from "vitest";
import { fitMiddleTruncate, truncateMiddle } from "@/lib/truncate-middle";

const BOLT12 =
  "lno1zrxq8pjw7qjlm68mtp7e3yvxee4y5xrgjhhyf2fxhlphpckrvevh50u0qgdp960mnlm0lj7klh8djf0s6uxn65pw53k6qjj0lumssvuyj773sqsrq2358xsr57yjq2v3dwev8thg3vtpvy92k7r0nmnp7vzjvzqrw4qsqvmzcu8q9d44de9hme3zn4chjsmuqr9hsx79v8xc7ngp0tz6vjx44d5znmt5l8ertl3yk5a3pk77vmsm2hkyqfcv34a2sunzmjz0w8amytk7uh4hv74wm7va6tlwx26g0dq64z3czqqs5qdgvkad0p7slurqtg2cskujk5";

describe("truncateMiddle", () => {
  it("leaves short identifiers unchanged", () => {
    const address = "psacramento@cake.cash";
    expect(truncateMiddle(address, 80)).toBe(address);
    expect(truncateMiddle(address, address.length)).toBe(address);
  });

  it("keeps the beginning and end of a long identifier", () => {
    const original = BOLT12;
    const shown = truncateMiddle(original, 32);

    expect(shown).not.toBe(original);
    expect(original).toBe(BOLT12);
    expect(shown.startsWith("lno1zrxq8pjw7")).toBe(true);
    expect(shown.endsWith("2cskujk5")).toBe(true);
    expect(shown.includes("…")).toBe(true);
    expect(shown.endsWith("…")).toBe(false);
    expect(shown.length).toBe(32);
  });

  it("balances the visible prefix and suffix", () => {
    expect(truncateMiddle("abcdefghij", 7)).toBe("abc…hij");
  });
});

describe("fitMiddleTruncate", () => {
  it("returns the original value when it fits", () => {
    const address = "psacramento@cake.cash";
    expect(fitMiddleTruncate(address, () => true)).toBe(address);
  });

  it("picks the longest candidate that fits", () => {
    const shown = fitMiddleTruncate(BOLT12, (text) => text.length <= 24);
    expect(shown.length).toBe(24);
    expect(shown.startsWith(BOLT12.slice(0, 8))).toBe(true);
    expect(shown.endsWith(BOLT12.slice(-8))).toBe(true);
    expect(fitMiddleTruncate(BOLT12, (text) => text.length <= 25)?.length).toBeLessThanOrEqual(25);
  });
});
