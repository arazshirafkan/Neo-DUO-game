import { expect, test } from "@playwright/test";

test("production build exposes a valid install manifest and app icon", async ({ page }) => {
  await page.goto("/");
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(manifestHref).toBeTruthy();

  const manifestResponse = await page.request.get(new URL(manifestHref!, page.url()).toString());
  expect(manifestResponse.ok()).toBe(true);
  const manifest = await manifestResponse.json() as {
    name?: string;
    start_url?: string;
    scope?: string;
    display?: string;
    icons?: Array<{ src: string; type: string; sizes: string }>;
  };
  expect(manifest.name).toContain("ARAZ DUO");
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("./");
  expect(manifest.scope).toBe("./");
  expect(manifest.icons?.some((icon) => icon.type === "image/svg+xml" && icon.sizes === "any")).toBe(true);

  const iconResponse = await page.request.get(new URL(manifest.icons![0]!.src, manifestResponse.url()).toString());
  expect(iconResponse.ok()).toBe(true);
});

test("precaches the app so a returning player can reload while offline", async ({ page, context }) => {
  test.setTimeout(45_000);
  await page.goto("/");
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active);
  }, null, { timeout: 20_000 });

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.reload({ waitUntil: "domcontentloaded" });
    if (await page.evaluate(() => navigator.serviceWorker.controller !== null)) break;
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 10_000 });
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { name: /good times/i })).toBeVisible();

  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { name: /good times/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /explore the collection/i })).toBeVisible();
  } finally {
    await context.setOffline(false);
  }
});
