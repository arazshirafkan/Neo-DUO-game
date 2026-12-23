import { expect, test, type Page } from "@playwright/test";

async function installLudoContext(page: Page, diceValues: readonly number[], locale: "en" | "fa" = "en") {
  await page.addInitScript(({ values, language }) => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: {
        locale: language,
        theme: "system",
        soundEnabled: false,
        motion: "reduced",
        favoriteGameIds: [],
        onboardingCompleted: true,
      },
    }));
    const sequence = values.map((value) => value - 1);
    let index = 0;
    Object.defineProperty(globalThis.crypto, "getRandomValues", {
      configurable: true,
      value: (array: Uint32Array) => {
        if (array instanceof Uint32Array) {
          array[0] = sequence[Math.min(index, sequence.length - 1)] ?? 0;
          index += 1;
          return array;
        }
        throw new TypeError("Unexpected random buffer in deterministic Ludo test.");
      },
    });
  }, { values: [...diceValues], language: locale });
}

test("starts a match, enters a token on six, grants a bonus roll and restores the session", async ({ page }) => {
  await installLudoContext(page, [6, 2]);
  await page.goto("/#/play/ludo");

  await expect(page.getByRole("heading", { name: "Ludo" })).toBeVisible();
  await expect(page.locator(".ludo-board")).toBeVisible();
  await page.getByRole("button", { name: "Start game" }).click();

  await page.getByRole("button", { name: "Roll dice" }).click();
  await expect(page.locator(".ludo-die-face")).toHaveText("6");
  const baseToken = page.getByRole("button", { name: /Player one.*Token 1, In base/ });
  await expect(baseToken).toBeEnabled();
  await baseToken.click();

  await expect(page.getByRole("button", { name: "Roll dice" })).toBeEnabled();
  await expect(page.locator(".ludo-bonus-pill")).toBeVisible();
  await expect(page.getByRole("button", { name: /Player one.*Token 1$/ })).toBeDisabled();
  await page.getByRole("button", { name: "Roll dice" }).click();
  const movedToken = page.getByRole("button", { name: /Player one.*Token 1$/ });
  await expect(movedToken).toBeEnabled();
  await movedToken.click();
  await expect(page.locator(".ludo-turn-card")).toContainText("Player two · Yellow");

  await page.reload();
  await expect(page.locator(".ludo-board")).toBeVisible();
  await expect(page.locator(".ludo-turn-card")).toContainText("Player two · Yellow");
  await expect(page.getByRole("button", { name: "Roll dice" })).toBeEnabled();
});

test("supports Persian RTL setup and persisted board themes", async ({ page }) => {
  await installLudoContext(page, [6], "fa");
  await page.goto("/#/play/ludo");

  await expect(page.locator("main.ludo-page")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "منچ" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "منچ" })).toBeVisible();
  await expect(page.getByRole("button", { name: "شروع بازی" })).toBeVisible();

  await page.locator(".ludo-theme-panel summary").click();
  const boardTheme = page.locator(".ludo-theme-grid select").nth(0);
  await boardTheme.selectOption({ index: 1 });
  const selectedTheme = await boardTheme.inputValue();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("araz-duo:board-theme:ludo"))).not.toBeNull();

  await page.reload();
  await page.locator(".ludo-theme-panel summary").click();
  await expect(page.locator(".ludo-theme-grid select").nth(0)).toHaveValue(selectedTheme);
});
