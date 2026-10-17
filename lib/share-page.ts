import { copyText } from "@/lib/clipboard";

export function canSharePageUrl(url: string): boolean {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  const data = { url };
  if (typeof navigator.canShare === "function") {
    try {
      return navigator.canShare(data);
    } catch {
      return false;
    }
  }
  return true;
}

export type SharePageLinkResult = "shared" | "copied" | "cancelled" | "failed";

/**
 * Share a public donation page URL via the Web Share API when available,
 * otherwise copy it to the clipboard from the same user gesture.
 */
export async function sharePageLink(options: {
  url: string;
  title?: string;
}): Promise<SharePageLinkResult> {
  const { url, title } = options;
  const shareData = title ? { title, url } : { url };

  if (canSharePageUrl(url)) {
    try {
      await navigator.share(shareData);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
      if (error instanceof Error && error.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  const ok = await copyText(url);
  return ok ? "copied" : "failed";
}
