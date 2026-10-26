import { converter, wcagContrast } from "culori";

const toOklch = converter("oklch");

export const SURFACE_OKLCH = {
  lightBackground: "oklch(1 0 0)",
  lightCard: "oklch(1 0 0)",
  darkBackground: "oklch(0.145 0 0)",
  darkCard: "oklch(0.205 0 0)",
} as const;

export type AccentContrastRatios = {
  textOnBackground: number;
  textOnCard: number;
  labelOnFill: number;
};

function contrast(a: string, b: string): number {
  const ca = toOklch(a);
  const cb = toOklch(b);
  if (!ca || !cb) return 0;
  return wcagContrast(ca, cb);
}

export function measureAccentContrast(
  primary: string,
  primaryForeground: string,
  mode: "light" | "dark"
): AccentContrastRatios {
  const background =
    mode === "light"
      ? SURFACE_OKLCH.lightBackground
      : SURFACE_OKLCH.darkBackground;
  const card =
    mode === "light" ? SURFACE_OKLCH.lightCard : SURFACE_OKLCH.darkCard;

  return {
    textOnBackground: contrast(primary, background),
    textOnCard: contrast(primary, card),
    labelOnFill: contrast(primaryForeground, primary),
  };
}
