import { describe, expect, it } from "vitest";
import { embedVisibilityFromSearchParams } from "@/lib/embed/visibility";

describe("embed visibility", () => {
  it("shows the full donation interface when the URL has no display params", () => {
    expect(embedVisibilityFromSearchParams({})).toEqual({
      avatar: true,
      title: true,
      description: true,
      links: true,
      viewFullPage: false,
    });
  });

  it("hides sections the export checkboxes turned off", () => {
    expect(
      embedVisibilityFromSearchParams({
        avatar: "0",
        title: "0",
        description: "0",
        links: "0",
        view: "1",
      })
    ).toEqual({
      avatar: false,
      title: false,
      description: false,
      links: false,
      viewFullPage: true,
    });
  });
});
