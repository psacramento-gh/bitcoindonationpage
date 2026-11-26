/**
 * Client addresses used as rate-limit subjects.
 *
 * IPv4 keeps the full address. IPv6 is reduced to its /64 so privacy
 * extensions and other interface-identifier changes stay in one bucket.
 * IPv4-mapped IPv6 (::ffff:0:0/96) is stored as the embedded IPv4 address
 * so it shares a bucket with the dotted form. The mapped form must be
 * detected before the /64 truncation: every IPv4-mapped address has the
 * same first 64 bits.
 */

/** Shared subject when no trustworthy address is available. */
export const UNTRUSTED_RATE_LIMIT_SUBJECT = "untrusted";

export function normalizeRateLimitIp(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /[\s,%[\]]/u.test(trimmed)) return null;

  const ipv4 = parseIPv4(trimmed);
  if (ipv4) return formatIPv4(ipv4);

  const ipv6 = parseIPv6(trimmed);
  if (!ipv6) return null;
  if (isIPv4Mapped(ipv6)) return formatIPv4(ipv6.subarray(12));

  const prefix = new Uint8Array(16);
  prefix.set(ipv6.subarray(0, 8), 0);
  return `${formatIPv6(prefix)}/64`;
}

function parseIPv4(input: string): Uint8Array | null {
  const parts = input.split(".");
  if (parts.length !== 4) return null;
  const bytes = new Uint8Array(4);
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    if (!part || !/^(?:0|[1-9]\d{0,2})$/u.test(part)) return null;
    const value = Number(part);
    if (value > 255) return null;
    bytes[index] = value;
  }
  return bytes;
}

function formatIPv4(bytes: Uint8Array): string {
  return `${bytes[0]}.${bytes[1]}.${bytes[2]}.${bytes[3]}`;
}

function parseIPv6(input: string): Uint8Array | null {
  if (!input.includes(":")) return null;

  let text = input;
  const lastColon = text.lastIndexOf(":");
  const tail = text.slice(lastColon + 1);
  if (tail.includes(".")) {
    const ipv4 = parseIPv4(tail);
    if (!ipv4) return null;
    const high = ((ipv4[0] << 8) | ipv4[1]).toString(16);
    const low = ((ipv4[2] << 8) | ipv4[3]).toString(16);
    text = `${text.slice(0, lastColon + 1)}${high}:${low}`;
  }

  const halves = text.split("::");
  if (halves.length > 2) return null;
  const left = parseHextets(halves[0] ?? "");
  if (!left) return null;

  if (halves.length === 1) {
    if (left.length !== 8) return null;
    return hextetsToBytes(left);
  }

  const right = parseHextets(halves[1] ?? "");
  if (!right) return null;
  if (left.length + right.length > 7) return null;
  const zeros = new Array<number>(8 - left.length - right.length).fill(0);
  return hextetsToBytes([...left, ...zeros, ...right]);
}

function parseHextets(value: string): number[] | null {
  if (value === "") return [];
  const parts = value.split(":");
  const hextets: number[] = [];
  for (const part of parts) {
    if (!/^[0-9a-fA-F]{1,4}$/u.test(part)) return null;
    hextets.push(Number.parseInt(part, 16));
  }
  return hextets;
}

function hextetsToBytes(hextets: number[]): Uint8Array {
  const bytes = new Uint8Array(16);
  hextets.forEach((hextet, index) => {
    bytes[index * 2] = (hextet >> 8) & 0xff;
    bytes[index * 2 + 1] = hextet & 0xff;
  });
  return bytes;
}

function isIPv4Mapped(bytes: Uint8Array): boolean {
  for (let index = 0; index < 10; index += 1) {
    if (bytes[index] !== 0) return false;
  }
  return bytes[10] === 0xff && bytes[11] === 0xff;
}

/** RFC 5952 textual form. The longest run of zeros is compressed; ties keep the first run. */
function formatIPv6(bytes: Uint8Array): string {
  const hextets: number[] = [];
  for (let index = 0; index < 8; index += 1) {
    hextets.push((bytes[index * 2] << 8) | bytes[index * 2 + 1]);
  }

  let bestStart = -1;
  let bestLength = 0;
  let index = 0;
  while (index < hextets.length) {
    if (hextets[index] !== 0) {
      index += 1;
      continue;
    }
    const start = index;
    while (index < hextets.length && hextets[index] === 0) index += 1;
    const length = index - start;
    if (length > bestLength) {
      bestStart = start;
      bestLength = length;
    }
  }

  if (bestLength < 2) {
    return hextets.map((part) => part.toString(16)).join(":");
  }

  const left = hextets.slice(0, bestStart).map((part) => part.toString(16));
  const right = hextets
    .slice(bestStart + bestLength)
    .map((part) => part.toString(16));
  return `${left.join(":")}::${right.join(":")}`;
}
