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
  await page.getByRole("button", { name: "Ink color Red" }).click();
  const brushSize = page.getByLabel("Brush size");
  await brushSize.focus();
  await page.keyboard.press("ArrowRight");
  await expect(brushSize).toHaveValue("8");
  const canvas = page.locator(".drawing-duel-canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  if (!(await canvas.boundingBox())) throw new Error("Drawing canvas is not visible.");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Drawing canvas is not visible.");
  await page.mouse.move(bounds.x + 30, bounds.y + 30);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.6, bounds.y + bounds.height * 0.5, { steps: 5 });
  await page.mouse.up();
  await expect(canvas.locator("path")).toHaveCount(1);
  await expect(canvas.locator("path").first()).toHaveAttribute("stroke", "#dc2626");
  await expect(canvas.locator("path").first()).toHaveAttribute("stroke-width", "8");
  await page.getByRole("button", { name: /pass to player (two|2)/i }).click();
  await expect(page.getByRole("heading", { name: /guesser's turn/i })).toBeVisible();
  await expect(page.getByText(answer, { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /start guessing/i }).click();
  await expect(page.getByRole("timer")).toHaveText("01:00");
  await page.getByLabel("Your guess").fill(answer);
  await page.getByRole("button", { name: /submit guess/i }).click();
  await expect(page.getByText(/correct guess/i)).toBeVisible();
  await expect(page.getByText(/team score: 1/i)).toBeVisible();
  await page.getByRole("button", { name: /next round/i }).click();
  await expect(page.getByRole("heading", { name: /player 2 · artist/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /pass to player 1/i })).toBeVisible();
});

test("Drawing Duel supports undo, eraser and clear canvas tools", async ({ page }) => {
  await page.goto("/#/play/drawing-duel");
  await page.getByRole("button", { name: /start duel/i }).click();
  const canvas = page.locator(".drawing-duel-canvas").first();
  let pointerId = 20;
  const drawStroke = async (x: number, y: number) => {
    const bounds = await canvas.boundingBox();
    if (!bounds) throw new Error("Drawing canvas is not visible.");
    const id = pointerId++;
    const start = {
      pointerId: id, pointerType: "touch", isPrimary: true,
      clientX: bounds.x + bounds.width * x, clientY: bounds.y + bounds.height * y,
    };
    const end = {
      pointerId: id, pointerType: "touch", isPrimary: true,
      clientX: bounds.x + bounds.width * (x + 0.2), clientY: bounds.y + bounds.height * (y + 0.2),
    };
    await canvas.dispatchEvent("pointerdown", start);
    await canvas.dispatchEvent("pointermove", end);
    await canvas.dispatchEvent("pointerup", end);
  };
  await drawStroke(0.1, 0.1);
  await expect(canvas.locator("path")).toHaveCount(1);
  await page.getByRole("button", { name: /undo last stroke/i }).click();
  await expect(canvas.locator("path")).toHaveCount(0);
  await drawStroke(0.1, 0.1);
  await page.getByRole("button", { name: /^eraser$/i }).click();
  await expect(page.getByRole("button", { name: /^pen$/i })).toHaveAttribute("aria-pressed", "true");
  await drawStroke(0.5, 0.5);
  await expect(canvas.locator("path")).toHaveCount(2);
  await expect(canvas.locator("path").nth(1)).toHaveAttribute("stroke", "var(--surface-raised)");
  await page.getByRole("button", { name: /clear canvas/i }).click();
  await expect(canvas.locator("path")).toHaveCount(0);
});

test("Drawing Duel accepts touch pointer input", async ({ page }) => {
  await page.goto("/#/play/drawing-duel");
  await page.getByRole("button", { name: /start duel/i }).click();
  const canvas = page.locator(".drawing-duel-canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Drawing canvas is not visible.");
  await canvas.dispatchEvent("pointerdown", {
    pointerId: 7, pointerType: "touch", isPrimary: true,
    clientX: bounds.x + bounds.width * 0.2, clientY: bounds.y + bounds.height * 0.2,
  });
  await canvas.dispatchEvent("pointermove", {
    pointerId: 7, pointerType: "touch", isPrimary: true,
    clientX: bounds.x + bounds.width * 0.7, clientY: bounds.y + bounds.height * 0.7,
  });
  await canvas.dispatchEvent("pointerup", {
    pointerId: 7, pointerType: "touch", isPrimary: true,
    clientX: bounds.x + bounds.width * 0.7, clientY: bounds.y + bounds.height * 0.7,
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
  await expect(page.getByRole("button", { name: /pass to player (two|2)/i })).toBeDisabled();
  await page.getByLabel(/write a short clue/i).fill("It helps you look at distant stars.");
  await page.getByRole("button", { name: /pass to player (two|2)/i }).click();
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
