import { describe, expect, it } from "vitest";
import { inspectBolt12Offer } from "@/lib/bolt12";
import { validateBolt12Offer } from "@/lib/validation";
import formatStringVectors from "@/lib/bolt12/format-string-test.json";
import offerVectors from "@/lib/bolt12/offers-test.json";

const PHOENIX_BOLT12_OFFER =
  "lno1zrxq8pjw7qjlm68mtp7e3yvxee4y5xrgjhhyf2fxhlphpckrvevh50u0qgdp960mnlm0lj7klh8djf0s6uxn65pw53k6qjj0lumssvuyj773sqsrq2358xsr57yjq2v3dwev8thg3vtpvy92k7r0nmnp7vzjvzqrw4qsqvmzcu8q9d44de9hme3zn4chjsmuqr9hsx79v8xc7ngp0tz6vjx44d5znmt5l8ertl3yk5a3pk77vmsm2hkyqfcv34a2sunzmjz0w8amytk7uh4hv74wm7va6tlwx26g0dq64z3czqqs5qdgvkad0p7slurqtg2cskujk5";

describe("BOLT 12 offer encoding", () => {
  it("accepts a real Phoenix offer with blinded paths", () => {
    expect(inspectBolt12Offer(PHOENIX_BOLT12_OFFER)).toBeNull();
    expect(
      inspectBolt12Offer(`lightning:${PHOENIX_BOLT12_OFFER}`)
    ).toBeNull();
  });

  it.each(offerVectors)("$description", (vector) => {
    const failure = inspectBolt12Offer(vector.bolt12);
    if (vector.valid) {
      expect(failure).toBeNull();
    } else {
      expect(failure).not.toBeNull();
    }
  });

  it.each(formatStringVectors)("$comment", (vector) => {
    const result = validateBolt12Offer(vector.string);
    expect(result.ok).toBe(vector.valid);
  });
});
