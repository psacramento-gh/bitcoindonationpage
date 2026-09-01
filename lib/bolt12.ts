import { secp256k1 } from "@noble/curves/secp256k1.js";

// BOLT 12 offers are checksumless bech32 (`lno1...`) whose TLV payload may
// include blinded paths. The previous `bolt12-ts` decoder skipped
// `first_node_id` / `sciddir_or_pubkey` and rejected valid wallet offers.

const BECH32_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const OFFER_HRP = "lno";
const OTHER_BOLT12_HRPS = new Set(["lnr", "lni"]);
const KNOWN_OFFER_TLV_TYPES = new Set([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]);
const MAX_OFFER_CHARS = 10_000;
const utf8 = new TextDecoder("utf-8", { fatal: true });

export type Bolt12OfferFailure = "empty" | "not-offer" | "invalid";

class DecodeError extends Error {
  constructor(message = "invalid") {
    super(message);
    this.name = "DecodeError";
  }
}

function isBech32Char(char: string): boolean {
  return BECH32_CHARSET.includes(char.toLowerCase());
}

function stripLightningUri(value: string): string {
  return value.replace(/^lightning:/i, "").trim();
}

/**
 * BOLT 12 strings may insert `+` (optionally followed by whitespace) between
 * two bech32 characters. `+` at the start/end or doubled is invalid.
 */
function stripContinuations(value: string): string {
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (char !== "+") {
      out += char;
      continue;
    }
    if (out.length === 0 || !isBech32Char(out[out.length - 1])) {
      throw new DecodeError("invalid + continuation");
    }
    i += 1;
    while (i < value.length && /\s/.test(value[i])) {
      i += 1;
    }
    if (i >= value.length || !isBech32Char(value[i])) {
      throw new DecodeError("invalid + continuation");
    }
    i -= 1;
  }
  return out;
}

function canonicalizeBolt12(value: string): string {
  const trimmed = stripLightningUri(value.trim());
  if (!trimmed) {
    throw new DecodeError("empty");
  }
  if (trimmed.length > MAX_OFFER_CHARS) {
    throw new DecodeError("too long");
  }

  const significant = trimmed.replace(/[+\s]/g, "");
  const hasLower = /[a-z]/.test(significant);
  const hasUpper = /[A-Z]/.test(significant);
  if (hasLower && hasUpper) {
    throw new DecodeError("mixed case");
  }

  return stripContinuations(trimmed).toLowerCase();
}

function convertBits(
  data: Uint8Array,
  inBits: number,
  outBits: number,
  pad: boolean
): Uint8Array {
  let value = 0;
  let bits = 0;
  const out: number[] = [];
  const maxv = (1 << outBits) - 1;
  for (const n of data) {
    value = (value << inBits) | n;
    bits += inBits;
    while (bits >= outBits) {
      bits -= outBits;
      out.push((value >>> bits) & maxv);
    }
  }
  if (pad) {
    if (bits > 0) {
      out.push((value << (outBits - bits)) & maxv);
    }
  } else {
    if (bits >= inBits) {
      throw new DecodeError("excess padding");
    }
    if ((value << (outBits - bits)) & maxv) {
      throw new DecodeError("non-zero padding");
    }
  }
  return Uint8Array.from(out);
}

function decodeBech32Data(encoded: string): { hrp: string; bytes: Uint8Array } {
  const separator = encoded.indexOf("1");
  if (separator < 1) {
    throw new DecodeError("missing separator");
  }
  const hrp = encoded.slice(0, separator);
  const dataPart = encoded.slice(separator + 1);
  if (!dataPart) {
    throw new DecodeError("empty data");
  }
  const words = new Uint8Array(dataPart.length);
  for (let i = 0; i < dataPart.length; i += 1) {
    const index = BECH32_CHARSET.indexOf(dataPart[i]);
    if (index === -1) {
      throw new DecodeError("invalid character");
    }
    words[i] = index;
  }
  return { hrp, bytes: convertBits(words, 5, 8, false) };
}

function decodeBigSize(bytes: Uint8Array, offset: number): [bigint, number] {
  if (offset >= bytes.length) {
    throw new DecodeError("truncated bigsize");
  }
  const first = bytes[offset];
  if (first < 0xfd) {
    return [BigInt(first), offset + 1];
  }
  if (first === 0xfd) {
    if (offset + 3 > bytes.length) {
      throw new DecodeError("truncated bigsize");
    }
    const value = (bytes[offset + 1] << 8) | bytes[offset + 2];
    if (value < 0xfd) {
      throw new DecodeError("non-minimal bigsize");
    }
    return [BigInt(value), offset + 3];
  }
  if (first === 0xfe) {
    if (offset + 5 > bytes.length) {
      throw new DecodeError("truncated bigsize");
    }
    const value =
      ((bytes[offset + 1] << 24) |
        (bytes[offset + 2] << 16) |
        (bytes[offset + 3] << 8) |
        bytes[offset + 4]) >>>
      0;
    if (value < 0x10000) {
      throw new DecodeError("non-minimal bigsize");
    }
    return [BigInt(value), offset + 5];
  }
  if (offset + 9 > bytes.length) {
    throw new DecodeError("truncated bigsize");
  }
  let value = BigInt(0);
  for (let i = 1; i <= 8; i += 1) {
    value = (value << BigInt(8)) | BigInt(bytes[offset + i]);
  }
  if (value < BigInt("0x100000000")) {
    throw new DecodeError("non-minimal bigsize");
  }
  return [value, offset + 9];
}

type Tlv = { type: bigint; value: Uint8Array };

function decodeTlvStream(bytes: Uint8Array): Tlv[] {
  const entries: Tlv[] = [];
  let offset = 0;
  let previousType: bigint | null = null;
  while (offset < bytes.length) {
    const [type, afterType] = decodeBigSize(bytes, offset);
    const [length, afterLength] = decodeBigSize(bytes, afterType);
    const len = Number(length);
    if (!Number.isSafeInteger(len) || afterLength + len > bytes.length) {
      throw new DecodeError("truncated tlv");
    }
    if (previousType !== null && type <= previousType) {
      throw new DecodeError("tlv types out of order");
    }
    entries.push({ type, value: bytes.subarray(afterLength, afterLength + len) });
    previousType = type;
    offset = afterLength + len;
  }
  return entries;
}

function isAllowedOfferType(type: bigint): boolean {
  return (
    (type >= BigInt(1) && type <= BigInt(79)) ||
    (type >= BigInt(1_000_000_000) && type <= BigInt(1_999_999_999))
  );
}

function decodeTu64(bytes: Uint8Array): bigint {
  if (bytes.length > 8) {
    throw new DecodeError("tu64 too long");
  }
  if (bytes.length === 0) {
    return BigInt(0);
  }
  if (bytes[0] === 0) {
    throw new DecodeError("non-minimal tu64");
  }
  let value = BigInt(0);
  for (const byte of bytes) {
    value = (value << BigInt(8)) | BigInt(byte);
  }
  return value;
}

function decodeUtf8(bytes: Uint8Array): string {
  try {
    return utf8.decode(bytes);
  } catch {
    throw new DecodeError("invalid utf-8");
  }
}

function requirePoint(bytes: Uint8Array, offset: number): number {
  if (offset + 33 > bytes.length) {
    throw new DecodeError("truncated point");
  }
  const point = bytes.subarray(offset, offset + 33);
  if (!secp256k1.utils.isValidPublicKey(point, true)) {
    throw new DecodeError("invalid point");
  }
  return offset + 33;
}

function readU16(bytes: Uint8Array, offset: number): [number, number] {
  if (offset + 2 > bytes.length) {
    throw new DecodeError("truncated u16");
  }
  return [(bytes[offset] << 8) | bytes[offset + 1], offset + 2];
}

function skipIntroductionNode(bytes: Uint8Array, offset: number): number {
  if (offset >= bytes.length) {
    throw new DecodeError("truncated introduction node");
  }
  const first = bytes[offset];
  if (first === 0 || first === 1) {
    if (offset + 9 > bytes.length) {
      throw new DecodeError("truncated sciddir");
    }
    return offset + 9;
  }
  if (first === 2 || first === 3) {
    return requirePoint(bytes, offset);
  }
  throw new DecodeError("invalid introduction node");
}

function decodeBlindedPaths(bytes: Uint8Array): void {
  if (bytes.length === 0) {
    throw new DecodeError("empty offer_paths");
  }
  let offset = 0;
  let pathCount = 0;
  while (offset < bytes.length) {
    offset = skipIntroductionNode(bytes, offset);
    offset = requirePoint(bytes, offset);
    if (offset >= bytes.length) {
      throw new DecodeError("truncated num_hops");
    }
    const numHops = bytes[offset];
    offset += 1;
    if (numHops === 0) {
      throw new DecodeError("zero hops");
    }
    for (let i = 0; i < numHops; i += 1) {
      offset = requirePoint(bytes, offset);
      const [enclen, afterLen] = readU16(bytes, offset);
      if (afterLen + enclen > bytes.length) {
        throw new DecodeError("truncated hop payload");
      }
      offset = afterLen + enclen;
    }
    pathCount += 1;
  }
  if (pathCount === 0 || offset !== bytes.length) {
    throw new DecodeError("malformed offer_paths");
  }
}

function hasUnknownEvenFeatureBit(features: Uint8Array): boolean {
  for (let i = 0; i < features.length; i += 1) {
    const byte = features[features.length - 1 - i];
    for (let bit = 0; bit < 8; bit += 1) {
      if ((byte & (1 << bit)) !== 0) {
        const feature = i * 8 + bit;
        if (feature % 2 === 0) {
          return true;
        }
      }
    }
  }
  return false;
}

function validateOfferTlvs(entries: Tlv[]): void {
  let hasAmount = false;
  let hasCurrency = false;
  let hasDescription = false;
  let hasIssuerId = false;
  let hasPaths = false;

  for (const { type, value } of entries) {
    if (!isAllowedOfferType(type)) {
      throw new DecodeError("tlv type out of range");
    }
    const numericType = Number(type);
    if (type % BigInt(2) === BigInt(0) && !KNOWN_OFFER_TLV_TYPES.has(numericType)) {
      throw new DecodeError("unknown even tlv");
    }

    switch (numericType) {
      case 2:
        if (value.length === 0 || value.length % 32 !== 0) {
          throw new DecodeError("invalid offer_chains");
        }
        break;
      case 6:
        decodeUtf8(value);
        hasCurrency = true;
        break;
      case 8: {
        const amount = decodeTu64(value);
        if (amount === BigInt(0)) {
          throw new DecodeError("zero offer_amount");
        }
        hasAmount = true;
        break;
      }
      case 10:
        decodeUtf8(value);
        hasDescription = true;
        break;
      case 12:
        if (hasUnknownEvenFeatureBit(value)) {
          throw new DecodeError("unknown even feature");
        }
        break;
      case 14:
        decodeTu64(value);
        break;
      case 16:
        decodeBlindedPaths(value);
        hasPaths = true;
        break;
      case 18:
        decodeUtf8(value);
        break;
      case 20:
        decodeTu64(value);
        break;
      case 22:
        if (value.length !== 33 || !secp256k1.utils.isValidPublicKey(value, true)) {
          throw new DecodeError("invalid offer_issuer_id");
        }
        hasIssuerId = true;
        break;
      default:
        break;
    }
  }

  if (hasAmount && !hasDescription) {
    throw new DecodeError("amount without description");
  }
  if (hasCurrency && !hasAmount) {
    throw new DecodeError("currency without amount");
  }
  if (!hasIssuerId && !hasPaths) {
    throw new DecodeError("missing issuer_id and paths");
  }
}

export function inspectBolt12Offer(value: string): Bolt12OfferFailure | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "empty";
  }
  try {
    const canonical = canonicalizeBolt12(trimmed);
    const { hrp, bytes } = decodeBech32Data(canonical);
    if (OTHER_BOLT12_HRPS.has(hrp)) {
      return "not-offer";
    }
    if (hrp !== OFFER_HRP) {
      return "invalid";
    }
    validateOfferTlvs(decodeTlvStream(bytes));
    return null;
  } catch {
    return "invalid";
  }
}
