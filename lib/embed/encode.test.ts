import { describe, expect, it } from "vitest";
import {
  decodeEmbedSnapshot,
  encodeEmbedSnapshot,
  escapeHtmlAttribute,
} from "@/lib/embed/encode";
import type { EmbedSnapshot } from "@/lib/embed/types";

const snapshot: EmbedSnapshot = {
  v: 1,
  title: 'Hello "world"',
  methods: [{ id: "lightning", value: "me@example.com" }],
};

describe("embed encode", () => {
  it("round-trips snapshots through base64url", () => {
    const encoded = encodeEmbedSnapshot(snapshot);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeEmbedSnapshot(encoded)).toEqual(snapshot);
  });

  it("escapes HTML attribute values", () => {
    expect(escapeHtmlAttribute(`a&b"c'<d>`)).toBe(
      "a&amp;b&quot;c&#39;&lt;d&gt;"
    );
  });
});
