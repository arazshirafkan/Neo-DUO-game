import { expect, test } from "@playwright/test";

test.describe("ARAZ DUO accessibility foundations", () => {
  test("provides named controls and a valid bilingual document direction", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const unnamedButtons = await page.locator("button").evaluateAll((buttons) =>
      buttons.filter((button) => !button.getAttribute("aria-label") && !button.textContent?.trim()).length,
    );
    const unnamedLinks = await page.locator("a").evaluateAll((links) =>
      links.filter((link) => !link.getAttribute("aria-label") && !link.textContent?.trim()).length,
    );
    const imagesWithoutAlt = await page.locator("img").evaluateAll((images) =>
      images.filter((image) => !image.hasAttribute("alt")).length,
    );
    expect(unnamedButtons).toBe(0);
    expect(unnamedLinks).toBe(0);
    expect(imagesWithoutAlt).toBe(0);

    await page.getByRole("button", { name: "فارسی" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("skip navigation focuses main content without changing the application route", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
    await page.goto("/");
    await page.waitForFunction(() => window.location.hash === "#/");
    const initialUrl = page.url();
    const skipLink = page.getByRole("link", { name: /skip to main content/i });
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
    await expect(page.getByRole("heading", { name: /good times/i })).toBeVisible();
  });

  test("first-run dialog keeps keyboard focus inside and supports Escape", async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem("araz-duo:settings"));
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: /make room for a rematch/i });
    await expect(dialog).toBeVisible();
    const start = dialog.getByRole("button", { name: /let’s play/i });
    await expect(start).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(start).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
