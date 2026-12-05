const baseURL = process.env.COSMOS_TEST_URL || "http://127.0.0.1:5173";
import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
let errors = [];
p.on("pageerror", (e) => errors.push(e.stack));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
});
await p.goto(baseURL);
await p.waitForTimeout(1500);
if (await p.locator("#skip-intro").isVisible())
  await p.locator("#skip-intro").click();
await expect(p.locator(".tile")).toHaveCount(18);
await p.waitForFunction(() => document.body.classList.contains("webgl"));
await p.screenshot({ path: "artifacts/qa/desktop-preview.png" });
for (const image of await p
  .locator(".tile img")
  .evaluateAll((images) => images.map((i) => i.src))) {
  const response = await p.request.get(image);
  expect(response.status()).toBe(200);
}
for (const link of await p
  .locator("nav a")
  .evaluateAll((a) => a.map((x) => x.hash))) {
  expect(await p.locator(link).count()).toBe(1);
}
await p.locator("#search").fill("spiral");
await expect(p.locator(".tile")).toHaveCount(2);
await p.locator("#search").fill("");
await p.locator('[data-category="Black Holes"]').click();
await expect(p.locator(".tile")).toHaveCount(3);
await p.locator('[data-category="Space Missions"]').click();
await expect(p.locator(".tile")).toHaveCount(1);
await p.locator('[data-category="All"]').click();
await p.locator(".save").first().click();
await p.locator("#favorites").click();
await expect(p.locator(".tile")).toHaveCount(1);
await p.locator("#favorites").click();
await p.locator(".tile").first().click();
await expect(p.locator("#viewer")).toBeVisible();
await expect(p.locator("#name")).toHaveText("Astronaut Gazing at Earthrise");
await p.keyboard.press("ArrowRight");
await expect(p.locator("#name")).toHaveText(
  "Celestial Pillars in Vivid Nebula Light",
);
await p.locator("#zoom-in").click();
await expect(p.locator("#zoom-level")).toHaveText("150%");
await p.locator("#zoom-out").click();
await expect(p.locator("#zoom-level")).toHaveText("100%");
const pan = await p.locator("#image-pan").boundingBox();
await p.mouse.move(pan.x + pan.width * 0.7, pan.y + pan.height / 2);
await p.mouse.down();
await p.mouse.move(pan.x + pan.width * 0.3, pan.y + pan.height / 2, {
  steps: 6,
});
await p.mouse.up();
await expect(p.locator("#name")).toHaveText(
  "Cosmic Panorama: Worlds and Galaxies",
);
if (await p.locator("#fullscreen").isVisible()) {
  await p.locator("#fullscreen").click();
  await p.waitForTimeout(150);
  if (await p.evaluate(() => !!document.fullscreenElement))
    await p.locator("#fullscreen").click();
}
await p.keyboard.press("Escape");
await expect(p.locator("#viewer")).not.toBeVisible();
await expect(p.locator(".tile").first()).toBeFocused();
await p.locator("#search").fill("no such world");
await expect(p.locator("#empty")).toBeVisible();
await p.locator("#reset").click();
await expect(p.locator(".tile")).toHaveCount(18);
await p.locator("#solar").scrollIntoViewIfNeeded();
await p
  .locator("#planet-buttons button")
  .filter({ hasText: /^Earth$/ })
  .click();
await expect(p.locator("#planet-name")).toHaveText("Earth");
await p.locator("#pause-orbits").click();
await expect(p.locator("#pause-orbits")).toHaveAttribute(
  "aria-pressed",
  "true",
);
await p.locator("#orbit-speed").fill("2");
await expect(p.locator("#speed-output")).toHaveText("2×");
await p.screenshot({ path: "artifacts/qa/solar-preview.png" });
await p.locator("#gallery").scrollIntoViewIfNeeded();
await p.locator(".tile").first().hover();
await p.waitForTimeout(500);
await p.screenshot({ path: "artifacts/qa/gallery-preview.png" });
await p.reload();
await p.waitForTimeout(1000);
await expect(p.locator("#intro")).not.toBeVisible();
await expect(p.locator(".save").first()).toHaveAttribute(
  "aria-pressed",
  "true",
);
await p.locator("#replay").click();
await expect(p.locator("#intro")).toBeVisible();
await p.waitForTimeout(10500);
await expect(p.locator("#intro")).not.toBeVisible();
await p.locator("#sound").click();
await expect(p.locator("#sound")).toHaveAttribute("aria-pressed", "true");
await p.locator("#volume").fill("0.1");
await p.locator("#sound").click();
await expect(p.locator("#sound")).toHaveAttribute("aria-pressed", "false");
await p.locator("#graphics").click();
await expect(p.locator("#graphics")).toHaveAttribute("aria-pressed", "false");
await p.locator("#graphics").click();
await expect(p.locator("#graphics")).toHaveAttribute("aria-pressed", "true");
const mobile = await b.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});
mobile.on("pageerror", (e) => errors.push(e.stack));
await mobile.goto(baseURL);
await mobile.waitForTimeout(1000);
await expect(mobile.locator("#intro")).not.toBeVisible();
await mobile.locator("#menu").click();
await expect(mobile.locator("#navigation")).toBeVisible();
await mobile.locator('#navigation a[href="#gallery"]').click();
await expect(mobile.locator("#navigation")).not.toBeVisible();
await expect(mobile.locator(".tile")).toHaveCount(18);
expect(
  await mobile.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  ),
).toBe(false);
console.log("mobile overflow false");
await mobile
  .locator(".tile img")
  .first()
  .evaluate((img) => img.decode());
await mobile
  .locator(".tile img")
  .nth(1)
  .evaluate((img) => img.decode());
await mobile.screenshot({ path: "artifacts/qa/mobile-preview.png" });
await mobile.locator(".tile").first().click();
await expect(mobile.locator("#viewer")).toBeVisible();
await mobile.locator("#close").click();
const fallback = await b.newPage({ reducedMotion: "reduce" });
await fallback.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    if (type.startsWith("webgl")) return null;
    return get.call(this, type, ...args);
  };
});
await fallback.goto(baseURL);
await expect(fallback.locator(".tile")).toHaveCount(18);
await fallback.locator(".tile").first().click();
await expect(fallback.locator("#viewer")).toBeVisible();
await expect(fallback.locator("#graphics-status")).toContainText(
  "Static observation mode",
);
console.log(
  "fallback",
  await fallback.locator("#graphics-status").textContent(),
);
console.log("ERRORS", errors);
await b.close();
if (errors.length) process.exitCode = 1;
else console.log("All integration checks passed");
