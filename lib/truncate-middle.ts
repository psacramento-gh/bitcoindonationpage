const ELLIPSIS = "…";

/**
 * Collapse a long identifier to one line while keeping the start and end visible.
 * Returns the original string when it already fits. Does not mutate `value`.
 */
export function truncateMiddle(value: string, maxChars: number): string {
  if (maxChars < 1 || value.length <= maxChars) return value;

  const budget = maxChars - ELLIPSIS.length;
  if (budget < 2) {
    return `${value.slice(0, Math.max(budget, 0))}${ELLIPSIS}`;
  }

  const head = Math.ceil(budget / 2);
  const tail = Math.floor(budget / 2);
  return `${value.slice(0, head)}${ELLIPSIS}${value.slice(value.length - tail)}`;
}

/**
 * Largest middle-truncated form of `value` for which `fits` returns true.
 * `fits` receives candidate display strings and must not be given a mutated original.
 */
export function fitMiddleTruncate(value: string, fits: (text: string) => boolean): string {
  if (fits(value)) return value;

  let low = 2;
  let high = value.length - 1;
  let best = truncateMiddle(value, Math.min(2, value.length));

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = truncateMiddle(value, mid);
    if (fits(candidate)) {
      best = candidate;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return best;
}
