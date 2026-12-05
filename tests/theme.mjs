import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await page.addInitScript(() =>
    sessionStorage.setItem("cosmos-intro-seen", "true"),
  );
  await page.goto(process.env.COSMOS_TEST_URL || "http://127.0.0.1:5173");
  const toggle = page.locator("#theme-toggle");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveClass(/theme-changing/);
  await expect(toggle).toHaveAccessibleName("Switch to dark theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, document.querySelector("#gallery").offsetTop - 90);
  });
  await page.screenshot({ path: "artifacts/qa/light-desktop.png" });
  await page.locator(".tile").first().click();
  await expect(page.locator("#viewer")).toBeVisible();
  await page.locator("#close").click();
  await expect(page.locator("#viewer")).not.toBeVisible();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).not.toHaveClass(/theme-changing/);
  await page.evaluate(() => {
    document.startViewTransition = undefined;
  });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveClass(/theme-changing/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await toggle.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(toggle).toBeVisible();
  await page.locator("#menu").click();
  await expect(page.locator("#navigation")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "artifacts/qa/light-mobile.png" });
  console.log(
    "Theme transition, persistence, keyboard, fallback, reduced motion and mobile checks passed",
  );
} finally {
  await browser.close();
}
