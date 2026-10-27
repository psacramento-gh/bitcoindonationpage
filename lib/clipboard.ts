/**
 * Copy text from a user gesture.
 * Tries the Clipboard API, then a textarea plus execCommand for framed
 * documents where clipboard-write is blocked (opaque iframe origins, or a
 * host that did not delegate the permission).
 */
export async function copyText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }

  try {
    if (typeof document === "undefined") return false;
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.append(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Copy an image (typically PNG) to the clipboard.
 *
 * Accepts a Blob or a Promise of a Blob. Prefer passing a Promise so
 * `navigator.clipboard.write` can be invoked synchronously inside a click
 * handler — Safari/iOS requires the write call itself to stay within the
 * user-gesture window (async work before write loses the gesture).
 *
 * Returns false when the Clipboard API is unavailable or rejects the write.
 */
export async function copyImageBlob(
  image: Blob | Promise<Blob>,
  mimeType = "image/png"
): Promise<boolean> {
  try {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard?.write ||
      typeof ClipboardItem === "undefined"
    ) {
      return false;
    }
    const item = new ClipboardItem({
      [mimeType]: image,
    });
    await navigator.clipboard.write([item]);
    return true;
  } catch {
    return false;
  }
}
