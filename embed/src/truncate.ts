const ELLIPSIS = "…";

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
