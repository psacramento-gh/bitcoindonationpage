import {
  concatenateTxtData,
  type FetchTxtRecords,
} from "@/lib/bip353";
import {
  dnsNameForDomainProof,
  parseDomainLinkUrl,
  wellKnownProofUrl,
} from "@/lib/link-verification/domain";
import {
  safeFetchText,
  type ResolveHostnameAddresses,
} from "@/lib/link-verification/safe-fetch";
import { haystackContainsProofToken } from "@/lib/link-verification/tokens";
import type { DomainProofCheckResult } from "@/lib/link-verification/types";

const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";

type DohTxtAnswer = {
  name?: string;
  type?: number;
  data?: string;
};

type DohTxtResponse = {
  Status?: number;
  Answer?: DohTxtAnswer[];
};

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
  // NXDOMAIN / NODATA are conclusive empty results (Status 3 = NXDOMAIN).
  const answers = (body.Answer ?? []).filter((answer) => answer.type === 16);
  const records = answers
    .map((answer) => answer.data ?? "")
    .filter((data) => data.length > 0);
  return {
    authentic: true,
    records,
  };
}

function fail(
  error: string,
  conclusive: boolean
): Extract<DomainProofCheckResult, { ok: false }> {
  return { ok: false, error, conclusive };
}

export type CheckDomainProofOptions = {
  url: string;
  proofToken: string;
  fetchTxt?: FetchTxtRecords;
  fetchImpl?: typeof fetch;
  resolveHostname?: ResolveHostnameAddresses;
};

/**
 * Verify domain control via DNS TXT and/or a .well-known proof file.
 * Either method is sufficient. Incomplete lookups do not downgrade badges.
 */
export async function checkDomainProof(
  input: CheckDomainProofOptions
): Promise<DomainProofCheckResult> {
  const parsed = parseDomainLinkUrl(input.url);
  if (!parsed) {
    return fail(
      "Only custom website URLs can be verified this way (for example https://example.com).",
      true
    );
  }
  if (!input.proofToken) {
    return fail("Missing proof token for this link.", true);
  }

  const dnsName = dnsNameForDomainProof(parsed.hostname);
  const fetchTxt = input.fetchTxt ?? fetchTxtViaCloudflareDoh;

  let dnsConclusive = false;
  let dnsError = "No matching DNS TXT proof was found.";
  try {
    const { records } = await fetchTxt(dnsName);
    dnsConclusive = true;
    for (const raw of records) {
      const text = concatenateTxtData(raw);
      if (haystackContainsProofToken(text, input.proofToken)) {
        return {
          ok: true,
          method: "dns_txt",
          hostname: parsed.hostname,
          canonicalUrl: parsed.canonicalUrl,
        };
      }
    }
  } catch {
    dnsConclusive = false;
    dnsError = "Could not look up the DNS TXT record. Try again shortly.";
  }

  const wellKnown = await safeFetchText({
    url: wellKnownProofUrl(parsed.hostname),
    fetchImpl: input.fetchImpl,
    resolveHostname: input.resolveHostname,
  });

  if (wellKnown.ok) {
    if (haystackContainsProofToken(wellKnown.body, input.proofToken)) {
      return {
        ok: true,
        method: "well_known",
        hostname: parsed.hostname,
        canonicalUrl: parsed.canonicalUrl,
      };
    }
    if (dnsConclusive) {
      return fail(
        "No matching proof token was found in DNS TXT or the .well-known file.",
        true
      );
    }
    return fail(dnsError, false);
  }

  if (dnsConclusive && wellKnown.conclusive) {
    return fail(
      "No matching proof token was found in DNS TXT or the .well-known file.",
      true
    );
  }

  if (!dnsConclusive) {
    return fail(dnsError, false);
  }
  return fail(wellKnown.error, false);
}
