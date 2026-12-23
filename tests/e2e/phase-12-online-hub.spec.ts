import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
    localStorage.removeItem("araz-duo:online-demo:v1");
  });
});

test("online hub demonstrates all six long-term capabilities without a backend", async ({ page }) => {
  await page.goto("/#/");
  await page.getByRole("link", { name: "Online" }).click();
  await expect(page.getByRole("heading", { name: "Play beyond the device." })).toBeVisible();

  await page.getByLabel("Display name").fill("Test Player");
  await page.getByRole("button", { name: "Create profile" }).click();
  await expect(page.getByText("Test Player", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Create chess room" }).click();
  await expect(page.locator(".online-room strong")).toHaveText(/[A-Z0-9]{6}/);
  const roomCode = await page.locator(".online-room strong").innerText();
  await page.getByLabel("Room code").fill(roomCode);
  await page.locator(".online-panel").nth(1).getByRole("button", { name: "Join", exact: true }).click();
  await expect(page.locator(".online-room")).toContainText("Two players ready");

  await page.getByRole("button", { name: "Create save" }).click();
  await expect(page.getByText(/1 saves · 1 pending/)).toBeVisible();
  await page.getByRole("button", { name: "Simulate sync" }).click();
  await expect(page.getByText(/1 demo save\(s\) marked synced locally/)).toBeVisible();

  await page.locator(".online-row").filter({ hasText: "Weekly Chess Open" }).getByRole("button", { name: "Join", exact: true }).click();
  await expect(page.getByText("Demo registration saved.")).toBeVisible();

  await page.getByRole("button", { name: "40 cr" }).click();
  await expect(page.getByRole("button", { name: "Unlocked" })).toBeVisible();

  await page.getByRole("button", { name: "Record win" }).click();
  await expect(page.locator(".online-stats")).toContainText("1");
  await expect(page.getByText(/First match/)).toBeVisible();
  await expect(page.getByText(/NO SERVER, PAYMENTS OR DATA TRANSFER/)).toBeVisible();
});
