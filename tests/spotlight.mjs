import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  await page.goto(process.env.COSMOS_TEST_URL || "http://127.0.0.1:5173");
  const choices = page.locator("#spotlight-choices button");
  await expect(choices).toHaveCount(4);
  await choices.nth(2).click();
  await expect(page.locator("#spotlight-title")).toHaveText(
    "Fiery Black Hole Over Cratered Asteroids",
  );
  await expect(choices.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(choices.nth(0)).toHaveAttribute("aria-pressed", "false");
  await page.locator('[data-category="Planets"]').click();
  await page.locator("#spotlight-open").click();
  await expect(page.locator("#viewer")).toBeVisible();
  await expect(page.locator("#name")).toHaveText(
    "Fiery Black Hole Over Cratered Asteroids",
  );
  await page.locator("#close").click();
  await page.locator('[data-category="Nebulae"]').click();
  await page.locator("#surprise").click();
  await expect(page.locator("#viewer-category")).toHaveText("Nebulae");
  await page.locator("#close").click();
  await page.locator(".save").first().click();
  await expect(page.locator(".save-toast")).toHaveText(
    "♥ Added to your collection",
  );
  await page.locator("#reset").evaluate((button) => button.click());
  await page.locator("#view-immersive").click();
  await expect(page.locator("#grid")).toHaveClass("immersive");
  await page.locator(".tile").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: "artifacts/qa/editorial-desktop.png" });
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.locator(".featured-art").scrollIntoViewIfNeeded();
    await page.locator(".featured-art > img").evaluate((img) => img.decode());
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: `artifacts/qa/spotlight-${width}.png` });
  }
  console.log(
    "Spotlight, discovery, save feedback and responsive layout checks passed",
  );
} finally {
  await browser.close();
}
