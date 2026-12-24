import { expect, test } from "@playwright/test";

test("Escape Together separates clues, supports hints and restores room progress", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("escape-test-initialized") !== "true") {
      localStorage.removeItem("araz-duo:escape-together:v1");
      sessionStorage.setItem("escape-test-initialized", "true");
    }
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/escape-together");
  await page.getByRole("button", { name: /start escape/i }).click();
  await expect(page.getByText("The first digit is the number of sides on a triangle.")).toBeVisible();
  await page.getByRole("button", { name: /pass device to player 2/i }).click();
  await expect(page.getByText("The second digit is the number of corners on a square.")).toBeVisible();
  await expect(page.getByText("The first digit is the number of sides on a triangle.")).toHaveCount(0);

  await page.getByRole("button", { name: /open the lock/i }).click();
  await page.getByLabel("Two-digit lock code").fill("00");
  await page.getByRole("button", { name: /^unlock$/i }).click();
  await expect(page.getByRole("alert")).toContainText(/not correct/i);
  await page.getByRole("button", { name: /use a hint/i }).click();
  await expect(page.getByText(/use the clues in the order/i)).toBeVisible();
  await page.getByLabel("Two-digit lock code").fill("34");
  await page.getByRole("button", { name: /^unlock$/i }).click();
  await expect(page.getByRole("heading", { name: /lock opened/i })).toBeVisible();
  await page.waitForFunction(() => localStorage.getItem("araz-duo:escape-together:v1")?.includes('"phase":"solved"'));

  await page.reload();
  await expect(page.getByRole("heading", { name: /lock opened/i })).toBeVisible();
  await page.getByRole("button", { name: /next room/i }).click();
  await expect(page.getByRole("heading", { name: "The Greenhouse" })).toBeVisible();
});
