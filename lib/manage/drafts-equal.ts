import type { PageDraft } from "@/lib/types";

/** Compare two drafts for manage dirty-state and save reconciliation. */
export function draftsEqual(a: PageDraft, b: PageDraft): boolean {
  if (a.links.length !== b.links.length) return false;
  for (let index = 0; index < a.links.length; index += 1) {
    const left = a.links[index];
    const right = b.links[index];
    if (left.label !== right.label || left.url !== right.url) return false;
  }
  const keys = Object.keys(a) as (keyof PageDraft)[];
  return keys.every((key) => {
    if (key === "links") return true;
    return a[key] === b[key];
  });
}