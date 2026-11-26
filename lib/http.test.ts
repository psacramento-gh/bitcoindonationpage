import { describe, expect, it } from "vitest";
import { requestIp } from "@/lib/http";
import { UNTRUSTED_RATE_LIMIT_SUBJECT } from "@/lib/ip-address";

function headers(values: Record<string, string>): Headers {
  return new Headers(values);
}

describe("trusted client addresses", () => {
  it("ignores forwarding headers when the process is not behind trusted infrastructure", () => {
    const env = {};
    expect(requestIp(headers({ "x-forwarded-for": "203.0.113.5" }), env)).toBe(
      UNTRUSTED_RATE_LIMIT_SUBJECT
    );
    expect(requestIp(headers({ "x-real-ip": "203.0.113.5" }), env)).toBe(
      UNTRUSTED_RATE_LIMIT_SUBJECT
    );
    expect(
      requestIp(headers({ "x-vercel-forwarded-for": "203.0.113.5" }), env)
    ).toBe(UNTRUSTED_RATE_LIMIT_SUBJECT);
    expect(requestIp(headers({ "x-forwarded-for": "198.51.100.9" }), env)).toBe(
      requestIp(headers({ "x-forwarded-for": "203.0.113.5" }), env)
    );
  });

  it("uses the Vercel platform address when a visitor also sends x-forwarded-for", () => {
    const env = { VERCEL: "1" };
    expect(
      requestIp(
        headers({
          "x-forwarded-for": "198.51.100.20",
          "x-vercel-forwarded-for": "203.0.113.8",
        }),
        env
      )
    ).toBe("203.0.113.8");
    expect(
      requestIp(
        headers({
          "x-forwarded-for": "198.51.100.99",
          "x-real-ip": "198.51.100.21",
          "x-vercel-forwarded-for": "203.0.113.8",
        }),
        env
      )
    ).toBe("203.0.113.8");
  });

  it("reads the platform address from x-real-ip and then x-forwarded-for on Vercel", () => {
    const env = { VERCEL: "1" };
    expect(requestIp(headers({ "x-real-ip": "203.0.113.9" }), env)).toBe(
      "203.0.113.9"
    );
    expect(requestIp(headers({ "x-forwarded-for": "203.0.113.10" }), env)).toBe(
      "203.0.113.10"
    );
  });

  it("normalizes equivalent Vercel IPv6 addresses into one /64", () => {
    const env = { VERCEL: "1" };
    const compressed = requestIp(
      headers({ "x-vercel-forwarded-for": "2001:db8:1:2::1" }),
      env
    );
    const expanded = requestIp(
      headers({
        "x-vercel-forwarded-for": "2001:0DB8:0001:0002:0000:0000:0000:0002",
      }),
      env
    );
    expect(compressed).toBe("2001:db8:1:2::/64");
    expect(expanded).toBe(compressed);
  });

  it("maps IPv4-mapped platform addresses onto the IPv4 bucket", () => {
    const env = { VERCEL: "1" };
    expect(
      requestIp(headers({ "x-real-ip": "::ffff:203.0.113.8" }), env)
    ).toBe("203.0.113.8");
    expect(requestIp(headers({ "x-real-ip": "203.0.113.8" }), env)).toBe(
      "203.0.113.8"
    );
  });

  it("shares one subject for a missing or malformed platform address", () => {
    const env = { VERCEL: "1" };
    expect(requestIp(headers({}), env)).toBe(UNTRUSTED_RATE_LIMIT_SUBJECT);
    expect(requestIp(headers({ "x-real-ip": "not-an-ip" }), env)).toBe(
      UNTRUSTED_RATE_LIMIT_SUBJECT
    );
    expect(requestIp(headers({ "x-real-ip": "" }), env)).toBe(
      UNTRUSTED_RATE_LIMIT_SUBJECT
    );
  });

  it("uses the address appended by a trusted proxy, not the left-hand visitor value", () => {
    const env = { TRUSTED_PROXY_HOPS: "1" };
    expect(
      requestIp(
        headers({ "x-forwarded-for": "198.51.100.1, 203.0.113.50" }),
        env
      )
    ).toBe("203.0.113.50");
    expect(
      requestIp(
        headers({
          "x-forwarded-for": "8.8.8.8, 203.0.113.50",
          "x-real-ip": "198.51.100.77",
        }),
        env
      )
    ).toBe("203.0.113.50");
  });

  it("selects the client address when more than one proxy appends to the chain", () => {
    const env = { TRUSTED_PROXY_HOPS: "2" };
    expect(
      requestIp(
        headers({ "x-forwarded-for": "198.51.100.1, 203.0.113.50, 192.0.2.10" }),
        env
      )
    ).toBe("203.0.113.50");
  });

  it("does not trust a chain shorter than the configured proxy hops", () => {
    const env = { TRUSTED_PROXY_HOPS: "2" };
    expect(requestIp(headers({ "x-forwarded-for": "203.0.113.50" }), env)).toBe(
      UNTRUSTED_RATE_LIMIT_SUBJECT
    );
  });

  it("ignores an invalid proxy hop count", () => {
    expect(
      requestIp(headers({ "x-forwarded-for": "203.0.113.50" }), {
        TRUSTED_PROXY_HOPS: "0",
      })
    ).toBe(UNTRUSTED_RATE_LIMIT_SUBJECT);
    expect(
      requestIp(headers({ "x-forwarded-for": "203.0.113.50" }), {
        TRUSTED_PROXY_HOPS: "nope",
      })
    ).toBe(UNTRUSTED_RATE_LIMIT_SUBJECT);
  });

  it("keeps Vercel platform rules when a proxy hop count is also set", () => {
    expect(
      requestIp(
        headers({
          "x-forwarded-for": "198.51.100.1, 203.0.113.50",
          "x-vercel-forwarded-for": "203.0.113.8",
        }),
        { VERCEL: "1", TRUSTED_PROXY_HOPS: "1" }
      )
    ).toBe("203.0.113.8");
  });
});
