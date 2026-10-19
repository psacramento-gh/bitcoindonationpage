import { describe, expect, it } from "vitest";
import { TERMS_VERSION } from "@/lib/constants";
import { resolveLegalVersion } from "@/lib/legal/documents";
import {
  currentLegalVersion,
  isLegalVersion,
  LEGAL_VERSIONS,
  privacyPath,
  termsPath,
} from "@/lib/legal/versions";

describe("legal versions", () => {
  it("keeps TERMS_VERSION registered as the current legal version", () => {
    expect(isLegalVersion(TERMS_VERSION)).toBe(true);
    expect(currentLegalVersion()).toBe(TERMS_VERSION);
    expect(LEGAL_VERSIONS).toContain(TERMS_VERSION);
  });

  it("builds canonical and versioned legal paths", () => {
    expect(termsPath()).toBe("/terms");
    expect(privacyPath()).toBe("/privacy");
    expect(termsPath("1")).toBe("/terms/1");
    expect(privacyPath("1")).toBe("/privacy/1");
  });

  it("rejects unknown versions", () => {
    expect(isLegalVersion("999")).toBe(false);
    expect(isLegalVersion("")).toBe(false);
    expect(resolveLegalVersion("999")).toBeNull();
    expect(resolveLegalVersion("1")).toBe("1");
    expect(resolveLegalVersion(undefined)).toBe(TERMS_VERSION);
  });
});
