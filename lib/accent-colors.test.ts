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

describe("accent colors", () => {
  it("defaults unknown values to orange", () => {
    expect(normalizeAccentColor(undefined)).toBe(DEFAULT_ACCENT_COLOR);
    expect(normalizeAccentColor(null)).toBe("orange");
    expect(normalizeAccentColor("")).toBe("orange");
    expect(normalizeAccentColor("neon")).toBe("orange");
    expect(normalizeAccentColor("teal")).toBe("teal");
  });

  it("exposes a fixed palette with AAA contrast documentation", () => {
    expect(ACCENT_COLOR_IDS).toEqual([
      "orange",
      "teal",
      "blue",
      "green",
      "rose",
      "violet",
    ]);
    expect(ACCENT_COLORS).toHaveLength(ACCENT_COLOR_IDS.length);

    for (const entry of ACCENT_COLORS) {
      expect(isAccentColorId(entry.id)).toBe(true);
      expect(entry.label.length).toBeGreaterThan(0);
      for (const mode of ["light", "dark"] as const) {
        const report = entry.contrast[mode];
        expect(report.textOnBackground).toBeGreaterThanOrEqual(7);
        expect(report.labelOnFill).toBeGreaterThanOrEqual(7);
        expect(report.nonTextOnBackground).toBeGreaterThanOrEqual(3);
      }
      expect(getAccentColor(entry.id).id).toBe(entry.id);
    }
  });

  it("emits light/dark text sources without fixing --bdp-primary-text inline", () => {
    const css = accentColorCssVars("teal");
    expect(css).toContain("--bdp-primary-text-light:");
    expect(css).toContain("--bdp-primary-text-dark:");
    expect(css).not.toMatch(/(?:^|;)\s*--bdp-primary-text:/);
  });
});
