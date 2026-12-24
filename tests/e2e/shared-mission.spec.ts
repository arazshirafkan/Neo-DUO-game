import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Shared Mission alternates players, logs events and completes a cooperative objective", async ({ page }) => {
  await page.goto("/#/play/shared-mission");
  await expect(page.getByRole("heading", { name: "Shared Mission" })).toBeVisible();
  await page.getByRole("button", { name: /start mission/i }).click();

  for (const action of ["Build", "Build", "Rest", "Coordinate", "Coordinate"]) {
    const actionButton = page.getByRole("button", { name: action, exact: true });
    if (await actionButton.count() === 0) break;
    await actionButton.click();
    const continueButton = page.getByRole("button", { name: /continue mission/i });
    if (await continueButton.count()) await continueButton.click();
  }

  await expect(page.getByRole("heading", { name: /mission accomplished/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /mission log/i })).toBeVisible();
});

test("Shared Mission renders Persian mission choices and RTL", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/shared-mission");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("مأموریت مشترک");
  await page.getByRole("button", { name: /شروع مأموریت/i }).click();
  await expect(page.getByRole("heading", { name: /اقدام بعدی تیم را انتخاب کن/i })).toBeVisible();
});
