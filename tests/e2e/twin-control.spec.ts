import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Twin Control coordinates navigator and engineer through a sector", async ({ page }) => {
  await page.goto("/#/play/twin-control");
  await expect(page.getByRole("heading", { name: "Twin Control" })).toBeVisible();
  await page.getByRole("button", { name: /start mission/i }).click();
  await expect(page.getByText(/upcoming hazard/i)).toBeVisible();
  await page.getByRole("button", { name: "Left" }).click();
  await expect(page.getByRole("heading", { name: /systems engineer's turn/i })).toBeVisible();
  await page.getByRole("button", { name: /take control/i }).click();
  await page.getByRole("button", { name: /shield/i }).click();
  await expect(page.getByRole("heading", { name: /team result/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /next sector/i })).toBeVisible();
});

test("Twin Control supports Persian RTL and clear two-player roles", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/twin-control");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("کنترل دوقلو");
  await page.getByRole("button", { name: /شروع مأموریت/i }).click();
  await expect(page.getByText(/مانع پیش رو/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /بازیکن اول · هدایتگر/i })).toBeVisible();
});
