import { describe, expect, it } from "vitest";
import { normalizeRateLimitIp } from "@/lib/ip-address";

describe("IPv4 rate-limit normalization", () => {
  it("keeps a full IPv4 address", () => {
    expect(normalizeRateLimitIp("203.0.113.10")).toBe("203.0.113.10");
    expect(normalizeRateLimitIp(" 203.0.113.10 ")).toBe("203.0.113.10");
  });

  it("keeps distinct IPv4 addresses in distinct buckets", () => {
    expect(normalizeRateLimitIp("203.0.113.10")).not.toBe(
      normalizeRateLimitIp("203.0.113.11")
    );
  });

  it("rejects ambiguous and malformed IPv4", () => {
    expect(normalizeRateLimitIp("192.168.001.1")).toBeNull();
    expect(normalizeRateLimitIp("192.168.1")).toBeNull();
    expect(normalizeRateLimitIp("999.1.1.1")).toBeNull();
    expect(normalizeRateLimitIp("1.2.3.4.5")).toBeNull();
    expect(normalizeRateLimitIp("")).toBeNull();
    expect(normalizeRateLimitIp("not-an-ip")).toBeNull();
  });
});

describe("IPv6 /64 rate-limit normalization", () => {
  it("groups interface identifiers inside one /64", () => {
    expect(normalizeRateLimitIp("2001:db8:1:2::1")).toBe("2001:db8:1:2::/64");
    expect(normalizeRateLimitIp("2001:db8:1:2::ffff")).toBe("2001:db8:1:2::/64");
  });

  it("treats compressed, expanded, and uppercase forms as the same prefix", () => {
    const compressed = normalizeRateLimitIp("2001:db8:1:2::1");
    const expanded = normalizeRateLimitIp(
      "2001:0db8:0001:0002:0000:0000:0000:0001"
    );
    const uppercase = normalizeRateLimitIp("2001:DB8:1:2::ABCD");
    expect(compressed).toBe("2001:db8:1:2::/64");
    expect(expanded).toBe(compressed);
    expect(uppercase).toBe(compressed);
  });

  it("keeps different /64 prefixes apart", () => {
    expect(normalizeRateLimitIp("2001:db8:1:2::1")).not.toBe(
      normalizeRateLimitIp("2001:db8:1:3::1")
    );
  });

  it("uses the embedded IPv4 address for IPv4-mapped IPv6", () => {
    expect(normalizeRateLimitIp("::ffff:192.0.2.1")).toBe("192.0.2.1");
    expect(normalizeRateLimitIp("::FFFF:192.0.2.1")).toBe("192.0.2.1");
    expect(normalizeRateLimitIp("0:0:0:0:0:ffff:192.0.2.1")).toBe("192.0.2.1");
    expect(normalizeRateLimitIp("::ffff:c000:201")).toBe("192.0.2.1");
    expect(normalizeRateLimitIp("192.0.2.1")).toBe("192.0.2.1");
    expect(normalizeRateLimitIp("::ffff:198.51.100.20")).toBe("198.51.100.20");
    expect(normalizeRateLimitIp("::ffff:192.0.2.1")).not.toBe(
      normalizeRateLimitIp("::ffff:198.51.100.20")
    );
  });

  it("rejects malformed IPv6", () => {
    expect(normalizeRateLimitIp("2001:db8::1::2")).toBeNull();
    expect(normalizeRateLimitIp("gggg::1")).toBeNull();
    expect(normalizeRateLimitIp("fe80::1%eth0")).toBeNull();
    expect(normalizeRateLimitIp("[2001:db8::1]")).toBeNull();
    expect(normalizeRateLimitIp("2001:db8::1, 2001:db8::2")).toBeNull();
  });
});
