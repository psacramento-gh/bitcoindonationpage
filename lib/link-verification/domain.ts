import { linkSiteFromUrl } from "@/lib/external-links";

export const DOMAIN_DNS_LABEL = "_bitcoindonationpage";
export const DOMAIN_WELL_KNOWN_PATH = "/.well-known/bitcoindonationpage.txt";

export type ParsedDomainLink = {
  /** Lowercased hostname from the URL (www preserved). */
  hostname: string;
  /**
   * Stable storage / match key for this domain link.
   * Path and query are ignored; scheme normalized to https.
   */
  canonicalUrl: string;
};

function isIpv4Literal(host: string): boolean {
  return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
}

function isIpv6Literal(host: string): boolean {
  return host.includes(":");
}

/**
 * Domains eligible for DNS / .well-known verification: custom websites, not
 * social profiles that have (or will have) their own provider checks.
 */
export function parseDomainLinkUrl(url: string): ParsedDomainLink | null {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === "localhost") return null;
  if (hostname.endsWith(".local") || hostname.endsWith(".internal")) return null;
  if (isIpv4Literal(hostname) || isIpv6Literal(hostname)) return null;
  if (!hostname.includes(".")) return null;
  if (hostname.startsWith(".") || hostname.endsWith(".") || hostname.includes("..")) {
    return null;
  }
  if (!/^[a-z0-9.-]+$/.test(hostname)) return null;

  // Recognized social / platform hosts use other verification methods.
  if (linkSiteFromUrl(parsed.href) !== "other") return null;

  return {
    hostname,
    canonicalUrl: `https://${hostname}`,
  };
}

export function canonicalDomainLinkUrl(url: string): string | null {
  return parseDomainLinkUrl(url)?.canonicalUrl ?? null;
}

export function isVerifiableDomainUrl(url: string): boolean {
  return parseDomainLinkUrl(url) !== null;
}

/** DNS owner name for the proof TXT record. */
export function dnsNameForDomainProof(hostname: string): string {
  return `${DOMAIN_DNS_LABEL}.${hostname.toLowerCase()}`;
}

/** Absolute URL of the well-known proof file (HTTPS only). */
export function wellKnownProofUrl(hostname: string): string {
  return `https://${hostname.toLowerCase()}${DOMAIN_WELL_KNOWN_PATH}`;
}
