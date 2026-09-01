import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

export const EDIT_KEY_PREFIX = "bdp_";

export function editKeyVerifier(editKey: string): string {
  return bytesToHex(sha256(utf8ToBytes(`edit-auth:v1:${editKey}`)));
}

export function hallmarkIdentityFromEditKey(editKey: string): string {
  return bytesToHex(sha256(utf8ToBytes(`hallmark:v1:${editKey}`)));
}

export function hashSessionToken(token: string): string {
  return bytesToHex(sha256(utf8ToBytes(`session:v1:${token}`)));
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const left = utf8ToBytes(a);
  const right = utf8ToBytes(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) {
    diff |= left[i] ^ right[i];
  }
  return diff === 0;
}

export function looksLikeEditKey(value: string): boolean {
  return /^bdp_[A-Za-z0-9_-]{40,}$/.test(value.trim());
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

export function generateEditKey(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return `${EDIT_KEY_PREFIX}${bytesToBase64Url(bytes)}`;
}
