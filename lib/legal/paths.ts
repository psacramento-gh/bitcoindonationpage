export function termsPath(version?: string): string {
  return version ? `/terms/${version}` : "/terms";
}

export function privacyPath(version?: string): string {
  return version ? `/privacy/${version}` : "/privacy";
}

export function legalPath(kind: "terms" | "privacy", version?: string): string {
  return kind === "terms" ? termsPath(version) : privacyPath(version);
}
