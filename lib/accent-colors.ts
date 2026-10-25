/**
 * Fixed donation-page accent palette (WCAG 2.x AAA).
 *
 * Tokens follow the site pattern:
 * - `--primary` / `--primary-foreground`: filled controls (e.g. Copy)
 * - `--primary-text`: accent-colored text and links (`.text-primary`)
 *
 * Contrast notes (against page backgrounds `oklch(1 0 0)` light /
 * `oklch(0.145 0 0)` dark, label `oklch(0.98 0.016 73.684)`):
 * - Accent text vs page background ≥ 7:1 (AAA normal text)
 * - Label vs accent fill ≥ 7:1 (AAA normal text)
 * - Non-text accent UI ≥ 3:1: light mode uses `--primary` vs background;
 *   dark mode uses `--primary-text` vs background (fill alone can sit under
 *   3:1 against the dark page while still meeting label AAA on the button).
 */

export const DEFAULT_ACCENT_COLOR = "orange" as const;

export const ACCENT_COLOR_IDS = [
  "orange",
  "teal",
  "blue",
  "green",
  "rose",
  "violet",
] as const;

export type AccentColorId = (typeof ACCENT_COLOR_IDS)[number];

export type AccentContrastReport = {
  /** Accent text/link vs page background. */
  textOnBackground: number;
  /** Button label vs accent fill. */
  labelOnFill: number;
  /** Non-text accent vs adjacent page background. */
  nonTextOnBackground: number;
};

export type AccentColorDefinition = {
  id: AccentColorId;
  /** Accessible name shown next to the swatch. */
  label: string;
  /** Light-mode fill (also used as light-mode accent text). */
  light: {
    primary: string;
    primaryForeground: string;
    primaryText: string;
  };
  /** Dark-mode tokens; text is lightened like the legacy orange accent. */
  dark: {
    primary: string;
    primaryForeground: string;
    primaryText: string;
  };
  /** Documented AAA contrast results used to qualify this entry. */
  contrast: {
    light: AccentContrastReport;
    dark: AccentContrastReport;
  };
};

export const ACCENT_COLORS: readonly AccentColorDefinition[] = [
  {
    id: "orange",
    label: "Orange",
    light: {
      primary: "oklch(0.47 0.2 38.4)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.47 0.2 38.4)",
    },
    dark: {
      primary: "oklch(0.47 0.2 38.4)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.72 0.16 45)",
    },
    contrast: {
      light: {
        textOnBackground: 7.46,
        labelOnFill: 7.03,
        nonTextOnBackground: 7.46,
      },
      dark: {
        textOnBackground: 7.54,
        labelOnFill: 7.03,
        nonTextOnBackground: 7.54,
      },
    },
  },
  {
    id: "teal",
    label: "Teal",
    light: {
      primary: "oklch(0.428 0.1 195)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.428 0.1 195)",
    },
    dark: {
      primary: "oklch(0.428 0.1 195)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.75 0.1 195)",
    },
    contrast: {
      light: {
        textOnBackground: 7.47,
        labelOnFill: 7.04,
        nonTextOnBackground: 7.47,
      },
      dark: {
        textOnBackground: 9.27,
        labelOnFill: 7.04,
        nonTextOnBackground: 9.27,
      },
    },
  },
  {
    id: "blue",
    label: "Blue",
    light: {
      primary: "oklch(0.452 0.17 255)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.452 0.17 255)",
    },
    dark: {
      primary: "oklch(0.452 0.17 255)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.72 0.14 255)",
    },
    contrast: {
      light: {
        textOnBackground: 7.43,
        labelOnFill: 7.0,
        nonTextOnBackground: 7.43,
      },
      dark: {
        textOnBackground: 7.97,
        labelOnFill: 7.0,
        nonTextOnBackground: 7.97,
      },
    },
  },
  {
    id: "green",
    label: "Green",
    light: {
      primary: "oklch(0.436 0.11 155)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.436 0.11 155)",
    },
    dark: {
      primary: "oklch(0.436 0.11 155)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.74 0.12 155)",
    },
    contrast: {
      light: {
        textOnBackground: 7.47,
        labelOnFill: 7.04,
        nonTextOnBackground: 7.47,
      },
      dark: {
        textOnBackground: 9.02,
        labelOnFill: 7.04,
        nonTextOnBackground: 9.02,
      },
    },
  },
  {
    id: "rose",
    label: "Rose",
    light: {
      primary: "oklch(0.474 0.19 20)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.474 0.19 20)",
    },
    dark: {
      primary: "oklch(0.474 0.19 20)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.72 0.15 20)",
    },
    contrast: {
      light: {
        textOnBackground: 7.44,
        labelOnFill: 7.01,
        nonTextOnBackground: 7.44,
      },
      dark: {
        textOnBackground: 7.46,
        labelOnFill: 7.01,
        nonTextOnBackground: 7.46,
      },
    },
  },
  {
    id: "violet",
    label: "Violet",
    light: {
      primary: "oklch(0.474 0.2 305)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.474 0.2 305)",
    },
    dark: {
      primary: "oklch(0.474 0.2 305)",
      primaryForeground: "oklch(0.98 0.016 73.684)",
      primaryText: "oklch(0.72 0.16 305)",
    },
    contrast: {
      light: {
        textOnBackground: 7.47,
        labelOnFill: 7.04,
        nonTextOnBackground: 7.47,
      },
      dark: {
        textOnBackground: 7.51,
        labelOnFill: 7.04,
        nonTextOnBackground: 7.51,
      },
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

/** Unknown / missing values fall back to orange. */
export function normalizeAccentColor(value: unknown): AccentColorId {
  return isAccentColorId(value) ? value : DEFAULT_ACCENT_COLOR;
}

export function getAccentColor(
  value: unknown
): AccentColorDefinition {
  return ACCENT_BY_ID.get(normalizeAccentColor(value))!;
}

/** Swatch preview color (light-mode fill). */
export function accentSwatchColor(id: AccentColorId): string {
  return getAccentColor(id).light.primary;
}

/**
 * Inline CSS custom properties for embeds / non-Tailwind surfaces.
 * Prefer `data-accent` + globals.css for the Next app.
 */
export function accentColorCssVars(id: AccentColorId): string {
  const entry = getAccentColor(id);
  return [
    `--primary:${entry.light.primary}`,
    `--primary-foreground:${entry.light.primaryForeground}`,
    `--primary-text:${entry.light.primaryText}`,
    `--bdp-primary:${entry.light.primary}`,
    `--bdp-primary-foreground:${entry.light.primaryForeground}`,
    `--bdp-primary-text:${entry.light.primaryText}`,
    `--bdp-primary-dark:${entry.dark.primary}`,
    `--bdp-primary-foreground-dark:${entry.dark.primaryForeground}`,
    `--bdp-primary-text-dark:${entry.dark.primaryText}`,
  ].join(";");
}
