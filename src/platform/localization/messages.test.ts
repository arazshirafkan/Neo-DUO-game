import { describe, expect, it } from "vitest";
import { getTextDirection, translate } from "./messages";

describe("localization catalog", () => {
  it("provides translated content for both supported locales", () => {
    expect(translate("en", "packReflex")).toBe("Reflex & Speed");
    expect(translate("fa", "packReflex")).toBe("سرعت و واکنش");
    expect(translate("fa", "boardChess")).toBe("شطرنج");
    expect(translate("en", "reactionDuel")).toBe("Reaction Duel");
    expect(translate("fa", "reactionDuel")).toBe("دوئل واکنش");
  });

  it("returns the correct text direction", () => {
    expect(getTextDirection("en")).toBe("ltr");
    expect(getTextDirection("fa")).toBe("rtl");
  });
});
