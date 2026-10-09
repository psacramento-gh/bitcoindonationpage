export type EmbedVisibility = {
  avatar: boolean;
  title: boolean;
  description: boolean;
  links: boolean;
  viewFullPage: boolean;
};

/** Bare /embed URLs show the full donation interface. */
export const FULL_EMBED_VISIBILITY: EmbedVisibility = {
  avatar: true,
  title: true,
  description: true,
  links: true,
  viewFullPage: false,
};

type SearchParamValue = string | string[] | undefined;

function first(value: SearchParamValue): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function flag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value === "1" || value === "true" || value === "yes";
}

export function embedVisibilityFromSearchParams(
  params: Record<string, SearchParamValue>
): EmbedVisibility {
  return {
    avatar: flag(first(params.avatar), true),
    title: flag(first(params.title), true),
    description: flag(first(params.description), true),
    links: flag(first(params.links), true),
    viewFullPage: flag(first(params.view), false),
  };
}
