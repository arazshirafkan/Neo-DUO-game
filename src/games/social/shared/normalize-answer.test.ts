import { describe, expect, it } from "vitest";
import { normalizeSocialAnswer } from "./normalize-answer";

describe("social answer normalization", () => {
  it("normalizes Arabic/Persian letter variants, diacritics and zero-width spacing", () => {
    expect(normalizeSocialAnswer(" كِتاب‌خوان ")).toBe("کتابخوان");
    expect(normalizeSocialAnswer("ي")).toBe("ی");
  });

  it("normalizes compatibility forms, case and repeated whitespace", () => {
    expect(normalizeSocialAnswer("  ＴＥＡ   Time ")).toBe("tea time");
  });
});
