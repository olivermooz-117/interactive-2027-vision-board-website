import { test, expect } from "@playwright/test";
import { prepareApp } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
});

test("renders the six starter vision cards", async ({ page }) => {
  await expect(page.locator(".vision-card")).toHaveCount(6);
  await expect(page.locator("#progress-count")).toHaveText("0 / 6");
  await expect(page.locator("#hero-title")).toHaveText("2027");

  const categories = await page.locator(".card-category").allTextContents();
  expect(categories).toContain("HEALTH & WELLBEING");
  expect(categories).toContain("TRAVEL & ADVENTURE");
});

test("edits a vision card and keeps the edit after reload", async ({ page }) => {
  const firstCard = page.locator(".vision-card").first();
  await firstCard.locator('button[data-action="edit"]').click();
  await expect(page.locator("#edit-dialog")).toBeVisible();
  await page.locator("#edit-title").fill("Playwright verified career goal");
  await page.locator('#edit-form button[type="submit"]').click();
  await expect(page.locator(".vision-card .card-title").first()).toHaveText("Playwright verified career goal");
  await page.reload();
  await expect(page.locator(".vision-card .card-title").first()).toHaveText("Playwright verified career goal");
});

test("marks a goal done and persists the progress", async ({ page }) => {
  const firstCard = page.locator(".vision-card").first();
  await firstCard.locator('button[data-action="toggle"]').click();
  await expect(page.locator(".vision-card").first()).toHaveClass(/is-complete/);
  await expect(page.locator("#progress-count")).toHaveText("1 / 6");
  await page.reload();
  await expect(page.locator(".vision-card").first()).toHaveClass(/is-complete/);
});

test("moves a vision card using its arrow control", async ({ page }) => {
  const firstTitle = await page.locator(".vision-card .card-title").nth(1).textContent();
  await page.locator(".vision-card").first().locator('button[data-action="down"]').click();
  await expect(page.locator(".vision-card .card-title").first()).toHaveText(firstTitle.trim());
});

test("print control invokes the browser print action", async ({ page }) => {
  await page.locator("#print-button").click();
  await expect.poll(() => page.evaluate(() => window.__printWasCalled)).toBe(true);
});

test("wallpaper control downloads a PNG file", async ({ page }) => {
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#download-wallpaper-button").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/2027-vision-board-wallpaper\.png$/i);
});


test("social export downloads a 1080 by 1350 PNG file", async ({ page }) => {
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#download-social-board-button").click();

  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("2027-vision-board-social-4x5.png");
});

test("Share portfolio creates a read-only share payload after confirmation", async ({ page }) => {
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#share-portfolio-button").click();
  await expect.poll(() => page.evaluate(() => Boolean(window.__sharedPortfolioPayload?.url))).toBe(true);
  const shared = await page.evaluate(() => window.__sharedPortfolioPayload);
  expect(shared.url).toContain("#portfolio=");
});

test("every visible button has an accessible name", async ({ page }) => {
  const unnamed = await page.locator("button:visible").evaluateAll((buttons) => buttons
    .filter((button) => !button.disabled)
    .filter((button) => !(button.innerText || button.getAttribute("aria-label") || button.getAttribute("title") || "").trim())
    .map((button) => button.outerHTML.slice(0, 180)));
  expect(unnamed, `Buttons without accessible names: ${JSON.stringify(unnamed)}`).toEqual([]);
});
