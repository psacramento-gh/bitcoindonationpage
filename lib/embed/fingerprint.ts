const STORAGE_PREFIX = "bdp-export-snapshot:";

export function snapshotFingerprint(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export function readCopiedSnapshotFingerprint(pageId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + pageId);
  } catch {
    return null;
  }
}

export function writeCopiedSnapshotFingerprint(pageId: string, fingerprint: string) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + pageId, fingerprint);
  } catch {
    // Private browsing can reject storage. The snippet still copies.
  }
}
