import { emptyDraft, type PageDraft } from "@/lib/types";

export const DRAFT_STORAGE_KEY = "bdp:create-draft:v1";

// Whitelist only public page fields. Never serialize an Edit Key or session.
export function serializeDraft(draft: PageDraft): string {
  const fields = emptyDraft();
  for (const key of Object.keys(fields) as (keyof PageDraft)[]) {
    Object.assign(fields, { [key]: draft[key] });
  }
  return JSON.stringify({ version: 1, draft: fields });
}

export function parseSavedDraft(raw: string | null): PageDraft | null {
  if (!raw || raw.length > 100_000) return null;
  try {
    const saved = JSON.parse(raw);
    if (saved?.version !== 1 || !saved.draft || typeof saved.draft !== "object") return null;
    const fields = emptyDraft();
    for (const key of Object.keys(fields) as (keyof PageDraft)[]) {
      if (typeof saved.draft[key] !== typeof fields[key]) return null;
      Object.assign(fields, { [key]: saved.draft[key] });
    }
    return fields;
  } catch {
    return null;
  }
}
