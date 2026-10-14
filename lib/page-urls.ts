/** Relative path for a public donation page. */
export function publicPagePath(publicCode: string, slug: string): string {
  return `/${encodeURIComponent(publicCode)}/${encodeURIComponent(slug)}`;
}

/** Relative path for a donation page embed. */
export function publicEmbedPath(publicCode: string, slug: string): string {
  return `${publicPagePath(publicCode, slug)}/embed`;
}
