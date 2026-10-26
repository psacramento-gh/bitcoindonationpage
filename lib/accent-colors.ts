/**
 * Fixed donation-page accent palette (WCAG 2.x AAA).
 *
 * One OKLCH shade per colour per mode drives buttons, links, and swatches.
 * `--primary` and `--primary-text` match; dark-mode buttons use dark
 * `--primary-foreground` on the light accent shade.
 *
 * Contrast is verified in `lib/accent-colors.test.ts` via `lib/accent-contrast.ts`.
 */

export const DEFAULT_ACCENT_COLOR = "blue" as const;

export const ACCENT_COLOR_IDS = [
  "blue",
  "orange",
  "gold",
  "teal",
  "green",
  "rose",
  "violet",
  "charcoal",
] as const;

export type AccentColorId = (typeof ACCENT_COLOR_IDS)[number];

export type AccentColorDefinition = {
  id: AccentColorId;
  /** Accessible name shown next to the swatch. */
  label: string;
  light: {
    primary: string;
    primaryForeground: string;
  };
  dark: {
    primary: string;
    primaryForeground: string;
  };
};

const DARK_BUTTON_LABEL = "oklch(0.145 0 0)";
const LIGHT_BUTTON_LABEL = "oklch(0.98 0.016 73.684)";

export const ACCENT_COLORS: readonly AccentColorDefinition[] = [
  {
    id: "blue",
    label: "Blue",
    light: {
      primary: "oklch(0.452 0.17 255)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.720 0.14 255)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "orange",
    label: "Orange",
    light: {
      primary: "oklch(0.461 0.17 72)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.719 0.15 72)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "gold",
    label: "Gold",
    light: {
      primary: "oklch(0.452 0.12 90)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.720 0.10 90)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "teal",
    label: "Teal",
    light: {
      primary: "oklch(0.428 0.1 195)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.750 0.1 195)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "green",
    label: "Green",
    light: {
      primary: "oklch(0.436 0.11 155)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.740 0.12 155)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "rose",
    label: "Rose",
    light: {
      primary: "oklch(0.474 0.19 20)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.730 0.15 20)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "violet",
    label: "Violet",
    light: {
      primary: "oklch(0.474 0.2 305)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.729 0.16 305)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
  {
    id: "charcoal",
    label: "Charcoal",
    light: {
      primary: "oklch(0.450 0.01 260)",
      primaryForeground: LIGHT_BUTTON_LABEL,
    },
    dark: {
      primary: "oklch(0.720 0.01 260)",
      primaryForeground: DARK_BUTTON_LABEL,
    },
  },
] as const;

const ACCENT_BY_ID = new Map(
  ACCENT_COLORS.map((entry) => [entry.id, entry] as const)
);

export function isAccentColorId(value: unknown): value is AccentColorId {
  return (
    typeof value === "string" &&
    (ACCENT_COLOR_IDS as readonly string[]).includes(value)
  );
}

/** Unknown / missing values fall back to the site default (blue). */
export function normalizeAccentColor(value: unknown): AccentColorId {
  return isAccentColorId(value) ? value : DEFAULT_ACCENT_COLOR;
}

export function getAccentColor(value: unknown): AccentColorDefinition {
  return ACCENT_BY_ID.get(normalizeAccentColor(value))!;
}

/** Site-wide default tokens (:root / .dark) — same as the blue palette entry. */
export function defaultSiteAccentTokens(): AccentColorDefinition {
  return getAccentColor(DEFAULT_ACCENT_COLOR);
}

/** Swatch preview color (light-mode accent shade). */
export function accentSwatchColor(id: AccentColorId): string {
  return getAccentColor(id).light.primary;
}

/**
 * Inline CSS custom properties for embeds / non-Tailwind surfaces.
 * Prefer `data-accent` + globals.css for the Next app when not using the default.
 */
export function accentColorCssVars(id: AccentColorId): string {
  const entry = getAccentColor(id);
  return [
    `--bdp-primary-light:${entry.light.primary}`,
    `--bdp-primary-foreground-light:${entry.light.primaryForeground}`,
    `--bdp-primary-dark:${entry.dark.primary}`,
    `--bdp-primary-foreground-dark:${entry.dark.primaryForeground}`,
  ].join(";");
}
