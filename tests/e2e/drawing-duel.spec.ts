import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Drawing Duel hides the prompt during handoff and accepts a correct guess", async ({ page }) => {
  await page.goto("/#/play/drawing-duel");
  await expect(page.getByRole("heading", { name: "Drawing Duel" })).toBeVisible();
  await page.getByRole("button", { name: /start duel/i }).click();
  const answer = await page.locator(".coop-round-result strong").innerText();
  const canvas = page.locator(".drawing-duel-canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Drawing canvas is not visible.");
  await canvas.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const start = { bubbles: true, clientX: bounds.left + 30, clientY: bounds.top + 30 };
    const end = { bubbles: true, clientX: bounds.left + bounds.width * 0.6, clientY: bounds.top + bounds.height * 0.5 };
    element.dispatchEvent(new MouseEvent("mousedown", start));
    element.dispatchEvent(new MouseEvent("mousemove", end));
    element.dispatchEvent(new MouseEvent("mouseup", end));
  });
  await expect(canvas.locator("path")).toHaveCount(1);
  await page.getByRole("button", { name: /pass to player two/i }).click();
  await expect(page.getByRole("heading", { name: /guesser's turn/i })).toBeVisible();
  await expect(page.getByText(answer, { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /start guessing/i }).click();
  await expect(page.getByRole("timer")).toHaveText("01:00");
  await page.getByLabel("Your guess").fill(answer);
  await page.getByRole("button", { name: /submit guess/i }).click();
  await expect(page.getByText(/correct guess/i)).toBeVisible();
  await expect(page.getByText(/score: 1/i)).toBeVisible();
});

test("Drawing Duel accepts touch pointer input", async ({ page }) => {
  await page.goto("/#/play/drawing-duel");
  await page.getByRole("button", { name: /start duel/i }).click();
  const canvas = page.locator(".drawing-duel-canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Drawing canvas is not visible.");
  await canvas.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const start = { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: bounds.left + bounds.width * 0.2, clientY: bounds.top + bounds.height * 0.2 };
    const end = { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: bounds.left + bounds.width * 0.7, clientY: bounds.top + bounds.height * 0.7 };
    element.dispatchEvent(new PointerEvent("pointerdown", start));
    element.dispatchEvent(new PointerEvent("pointermove", end));
    element.dispatchEvent(new PointerEvent("pointerup", end));
  });
  await expect(canvas.locator("path")).toHaveCount(1);
});

test("Drawing Duel offers a text clue alternative and round skip", async ({ page }) => {
  await page.goto("/#/play/drawing-duel");
  await page.getByLabel("Clue method").selectOption("text");
  await page.getByRole("button", { name: /start duel/i }).click();
  await expect(page.getByLabel(/write a short clue/i)).toBeVisible();
  const secretAnswer = await page.locator(".coop-round-result strong").innerText();
  await page.getByLabel(/write a short clue/i).fill(secretAnswer);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("button", { name: /pass to player two/i })).toBeDisabled();
  await page.getByLabel(/write a short clue/i).fill("It helps you look at distant stars.");
  await page.getByRole("button", { name: /pass to player two/i }).click();
  await page.getByRole("button", { name: /start guessing/i }).click();
  await expect(page.getByText("It helps you look at distant stars.")).toBeVisible();
  await page.getByRole("button", { name: /skip round/i }).click();
  await expect(page.getByText(/this round was skipped/i)).toBeVisible();
  await page.getByRole("button", { name: /next round/i }).click();
  await expect(page.getByText(/round: 2 \/ 5/i)).toBeVisible();
});

test("Drawing Duel supports Persian RTL and accessible text mode", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/drawing-duel");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("دوئل نقاشی");
  await page.getByLabel("روش ارائه سرنخ").selectOption("text");
  await page.getByRole("button", { name: /شروع دوئل/i }).click();
  await expect(page.getByText(/این واژه را نمایش بده/i)).toBeVisible();
  await expect(page.getByLabel(/یک سرنخ کوتاه بنویس/i)).toBeVisible();
});
