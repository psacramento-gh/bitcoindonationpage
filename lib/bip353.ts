import { inspectBolt12Offer } from "@/lib/bolt12";

const BITCOIN_PREFIX = "bitcoin:";
const BIP353_PREFIX = "₿";
const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";

export type Bip353AddressParts = {
  user: string;
  domain: string;
  /** Stored form: user@domain without ₿ */
  normalized: string;
};

export type Bip353ResolveSuccess = {
  ok: true;
  address: string;
  offer: string;
};

export type Bip353ResolveFailure = {
  ok: false;
  error: string;
};

export type Bip353ResolveResult = Bip353ResolveSuccess | Bip353ResolveFailure;

export type DohTxtAnswer = {
  name?: string;
  type?: number;
  TTL?: number;
  data?: string;
};

export type DohTxtResponse = {
  Status?: number;
  AD?: boolean;
  Answer?: DohTxtAnswer[];
};

export type FetchTxtRecords = (dnsName: string) => Promise<{
  authentic: boolean;
  records: string[];
}>;

function fail(error: string): Bip353ResolveFailure {
  return { ok: false, error };
}

/**
 * Strip an optional leading ₿ and trim. Does not validate format.
 */
export function stripBip353Prefix(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith(BIP353_PREFIX)) {
    return trimmed.slice(BIP353_PREFIX.length).trim();
  }
  return trimmed;
}

/**
 * Display form recommended by BIP 353: ₿user@domain
 */
export function formatBip353Display(address: string): string {
  const normalized = stripBip353Prefix(address);
  if (!normalized) return "";
  return `${BIP353_PREFIX}${normalized}`;
}

/**
 * Parse a BIP 353 human-readable payment address.
 * Accepts user@domain or ₿user@domain. Never labels this a Lightning Address.
 */
export function parseBip353Address(
  value: string
): { ok: true; parts: Bip353AddressParts } | { ok: false; error: string } {
  const address = stripBip353Prefix(value);
  if (!address) {
    return {
      ok: false,
      error:
        "Enter a human-readable Bitcoin payment address in the format ₿you@example.com.",
    };
  }
  if (address.length > 320) {
    return {
      ok: false,
      error:
        "This does not look like a valid human-readable Bitcoin payment address. Use the format ₿you@example.com.",
    };
  }
  const parts = address.split("@");
  if (parts.length !== 2) {
    return {
      ok: false,
      error:
        "This does not look like a valid human-readable Bitcoin payment address. Use the format ₿you@example.com.",
    };
  }
  const [userRaw, domainRaw] = parts;
  const user = userRaw.trim();
  const domain = domainRaw.trim().toLowerCase();
  if (!/^[a-zA-Z0-9._+-]{1,63}$/.test(user)) {
    return {
      ok: false,
      error:
        "This does not look like a valid human-readable Bitcoin payment address. Use the format ₿you@example.com.",
    };
  }
  if (
    !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain) ||
    domain.startsWith("-") ||
    domain.endsWith("-") ||
    domain.includes("..")
  ) {
    return {
      ok: false,
      error:
        "This does not look like a valid human-readable Bitcoin payment address. Use the format ₿you@example.com.",
    };
  }
  return {
    ok: true,
    parts: {
      user,
      domain,
      normalized: `${user}@${domain}`,
    },
  };
}

/** DNS owner name: user.user._bitcoin-payment.domain */
export function dnsNameForBip353(user: string, domain: string): string {
  return `${user.toLowerCase()}.user._bitcoin-payment.${domain.toLowerCase()}`;
}

/**
 * Decode a DoH TXT `data` field that may contain one or more quoted
 * character-strings (RFC 1035), concatenating without separators per BIP 353.
 */
export function concatenateTxtData(data: string): string {
  const trimmed = data.trim();
  if (!trimmed) return "";
  const pieces: string[] = [];
  const quoted = /"((?:\\.|[^"\\])*)"/g;
  let match: RegExpExecArray | null;
  let found = false;
  while ((match = quoted.exec(trimmed)) !== null) {
    found = true;
    pieces.push(match[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\"));
  }
  if (found) return pieces.join("");
  return trimmed;
}

/**
 * Extract a BOLT 12 offer from a BIP-21-style bitcoin: URI payment instructions string.
 */
export function extractBolt12OfferFromBitcoinUri(uri: string): string | null {
  const trimmed = uri.trim();
  if (!trimmed.toLowerCase().startsWith(BITCOIN_PREFIX)) return null;
  let query = "";
  const qIndex = trimmed.indexOf("?");
  if (qIndex >= 0) {
    query = trimmed.slice(qIndex + 1);
  } else {
    return null;
  }
  const params = new URLSearchParams(query);
  const offer = params.get("lno") ?? params.get("LNO");
  if (!offer) return null;
  const decoded = offer.trim();
  if (!decoded) return null;
  if (inspectBolt12Offer(decoded)) return null;
  return decoded;
}

/**
 * From one or more TXT RDATA payloads at the BIP 353 label, pick the single
 * bitcoin: record and extract a BOLT 12 offer.
 */
export function offerFromBitcoinPaymentTxtRecords(
  records: string[]
): { ok: true; offer: string } | { ok: false; error: string } {
  const bitcoinRecords: string[] = [];
  for (const raw of records) {
    const text = concatenateTxtData(raw).trim();
    if (!text) continue;
    if (text.toLowerCase().startsWith(BITCOIN_PREFIX)) {
      bitcoinRecords.push(text);
    }
  }
  if (bitcoinRecords.length === 0) {
    return {
      ok: false,
      error:
        "No Bitcoin payment instructions were found for this address. Check that a BIP 353 record exists.",
    };
  }
  if (bitcoinRecords.length > 1) {
    return {
      ok: false,
      error:
        "Multiple Bitcoin payment records were found for this address. BIP 353 requires exactly one.",
    };
  }
  const offer = extractBolt12OfferFromBitcoinUri(bitcoinRecords[0]);
  if (!offer) {
    return {
      ok: false,
      error:
        "This address does not resolve to a valid BOLT12 offer. The BIP 353 record must include an lno parameter.",
    };
  }
  return { ok: true, offer };
}

async function fetchTxtViaCloudflareDoh(dnsName: string): Promise<{
  authentic: boolean;
  records: string[];
}> {
  const url = new URL(DOH_ENDPOINT);
  url.searchParams.set("name", dnsName);
  url.searchParams.set("type", "TXT");
  const response = await fetch(url, {
    headers: { Accept: "application/dns-json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("DNS lookup failed.");
  }
  const body = (await response.json()) as DohTxtResponse;
  const answers = (body.Answer ?? []).filter((answer) => answer.type === 16);
  const records = answers
    .map((answer) => answer.data ?? "")
    .filter((data) => data.length > 0);
  return {
    authentic: body.AD === true,
    records,
  };
}

/**
 * Resolve a BIP 353 human-readable address to a BOLT 12 offer via DNSSEC-validated DoH.
 */
export async function resolveBip353Bolt12Offer(
  value: string,
  fetchTxt: FetchTxtRecords = fetchTxtViaCloudflareDoh
): Promise<Bip353ResolveResult> {
  const parsed = parseBip353Address(value);
  if (!parsed.ok) return fail(parsed.error);

  const dnsName = dnsNameForBip353(parsed.parts.user, parsed.parts.domain);
  let authentic: boolean;
  let records: string[];
  try {
    ({ authentic, records } = await fetchTxt(dnsName));
  } catch {
    return fail(
      "Could not resolve this address. Check the spelling and try again."
    );
  }

  if (!authentic) {
    return fail(
      "Could not verify DNSSEC for this address. Only DNSSEC-signed BIP 353 records are accepted."
    );
  }

  if (records.length === 0) {
    return fail(
      "No BIP 353 payment record was found for this address."
    );
  }

  const extracted = offerFromBitcoinPaymentTxtRecords(records);
  if (!extracted.ok) return fail(extracted.error);

  return {
    ok: true,
    address: parsed.parts.normalized,
    offer: extracted.offer,
  };
}
