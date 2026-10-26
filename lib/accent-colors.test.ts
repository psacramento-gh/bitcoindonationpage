import { describe, expect, it } from "vitest";
import {
  ACCENT_COLORS,
  ACCENT_COLOR_IDS,
  accentColorCssVars,
  DEFAULT_ACCENT_COLOR,
  getAccentColor,
  isAccentColorId,
  normalizeAccentColor,
} from "@/lib/accent-colors";
import { measureAccentContrast } from "@/lib/accent-contrast";

describe("accent colors", () => {
  it("defaults unknown values to blue", () => {
    expect(normalizeAccentColor(undefined)).toBe(DEFAULT_ACCENT_COLOR);
    expect(normalizeAccentColor(null)).toBe("blue");
    expect(normalizeAccentColor("")).toBe("blue");
    expect(normalizeAccentColor("neon")).toBe("blue");
    expect(normalizeAccentColor("teal")).toBe("teal");
  });

  it("exposes a fixed palette with blue first", () => {
    expect(ACCENT_COLOR_IDS).toEqual([
      "blue",
      "orange",
      "gold",
      "teal",
      "green",
      "rose",
      "violet",
      "charcoal",
    ]);
    expect(ACCENT_COLORS).toHaveLength(ACCENT_COLOR_IDS.length);

    for (const entry of ACCENT_COLORS) {
      expect(isAccentColorId(entry.id)).toBe(true);
      expect(entry.label.length).toBeGreaterThan(0);
      expect(getAccentColor(entry.id).id).toBe(entry.id);
    }
  });

  it("meets WCAG AAA contrast for every accent in light and dark mode", () => {
    for (const entry of ACCENT_COLORS) {
      for (const mode of ["light", "dark"] as const) {
        const tokens = entry[mode];
        const ratios = measureAccentContrast(
          tokens.primary,
          tokens.primaryForeground,
          mode
        );
        expect(ratios.textOnBackground).toBeGreaterThanOrEqual(7);
        expect(ratios.textOnCard).toBeGreaterThanOrEqual(7);
        expect(ratios.labelOnFill).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it("emits per-mode primary sources for embed overrides", () => {
    const css = accentColorCssVars("teal");
    expect(css).toContain("--bdp-primary-light:");
    expect(css).toContain("--bdp-primary-dark:");
    expect(css).toContain("--bdp-primary-foreground-light:");
    expect(css).toContain("--bdp-primary-foreground-dark:");
    expect(css).not.toMatch(/(?:^|;)\s*--bdp-primary-text:/);
  });
});
