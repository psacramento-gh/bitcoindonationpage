export async function checkSlugAvailability(
  slug: string,
  fetcher: typeof fetch = fetch,
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetcher(`/api/slugs?slug=${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      return response.status === 429
        ? "Too many URL checks. Wait a moment, then try again."
        : "Unable to check this URL right now. Please try again.";
    }
    const data: unknown = await response.json();
    if (typeof data !== "object" || data === null || !("available" in data)) {
      return "Unable to check this URL right now. Please try again.";
    }
    if (data.available === true) return null;
    if (data.available === false) return "That URL is already in use. Choose a different URL.";
    return "Unable to check this URL right now. Please try again.";
  } catch {
    return "Unable to check this URL. Check your connection and try again.";
  } finally {
    clearTimeout(timeout);
  }
}
