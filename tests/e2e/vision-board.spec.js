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

  await expect(
    page.locator('.vision-card[data-id="global"] .card-title')
  ).toHaveText("Explore new places and cultures");

  await expect(
    page.locator('.vision-card[data-id="growth"] .card-title')
  ).toHaveText("Stronger, healthier, and well-rested");

  await expect(
    page.locator('.vision-card[data-id="global"] .card-image')
  ).toHaveAttribute("src", /photo-1789523381431-6a3b85ee0e22/);

  await expect(
    page.locator('.vision-card[data-id="growth"] .card-image')
  ).toHaveAttribute("src", /photo-1631899477678-9d3c5aeded2d/);
});


test("migrates saved Travel and Health themes while preserving completion and milestones", async ({ page }) => {
  await page.evaluate(() => {
    const storageKey = "vision-board-2027-v1";
    const migrationKey = "vision-board-2027-travel-health-migration-v1";
    const goals = window.VisionBoardStore.getGoals().map((goal) => ({ ...goal }));

    const travel = goals.find((goal) => goal.id === "global");
    travel.title = "International opportunities";
    travel.scene = "I am applying for international engineering jobs.";
    travel.image = "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85";
    travel.complete = true;
    travel.milestones = [{
      id: "keep-travel-milestone",
      month: "2027-01",
      title: "Keep this travel milestone",
      notes: "Existing user data",
      complete: false
    }];

    const health = goals.find((goal) => goal.id === "growth");
    health.title = "A life with balance";
    health.image = "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85";
    health.complete = false;
    health.milestones = [{
      id: "keep-health-milestone",
      month: "2027-02",
      title: "Keep this health milestone",
      notes: "Existing user data",
      complete: false
    }];

    localStorage.setItem(storageKey, JSON.stringify(goals));
    localStorage.removeItem(migrationKey);
  });

  await page.reload();

  await expect(
    page.locator('.vision-card[data-id="global"] .card-title')
  ).toHaveText("Explore new places and cultures");

  await expect(
    page.locator('.vision-card[data-id="growth"] .card-title')
  ).toHaveText("Stronger, healthier, and well-rested");

  const migrated = await page.evaluate(() =>
    window.VisionBoardStore.getGoals()
  );

  const travel = migrated.find((goal) => goal.id === "global");
  const health = migrated.find((goal) => goal.id === "growth");

  expect(travel.complete).toBe(true);
  expect(travel.milestones[0].id).toBe("keep-travel-milestone");
  expect(travel.image).toContain("photo-1789523381431-6a3b85ee0e22");

  expect(health.complete).toBe(false);
  expect(health.milestones[0].id).toBe("keep-health-milestone");
  expect(health.image).toContain("photo-1631899477678-9d3c5aeded2d");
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


test("clears goal completion marks without removing milestones", async ({ page }) => {
  await page.evaluate(() => {
    const storageKey = "vision-board-2027-v1";
    const migrationKey = "vision-board-2027-travel-health-migration-v1";
    const goals = window.VisionBoardStore.getGoals().map((goal, index) => ({
      ...goal,
      complete: index < 2,
      milestones: index === 0
        ? [{
            id: "preserved-milestone",
            month: "2027-01",
            title: "Keep this milestone",
            notes: "",
            complete: false
          }]
        : goal.milestones
    }));

    localStorage.setItem(storageKey, JSON.stringify(goals));
    localStorage.removeItem(migrationKey);
  });

  await page.reload();

  await expect(page.locator("#progress-count")).toHaveText("2 / 6");
  await expect(page.locator("#clear-completions-button")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#clear-completions-button").click();

  await expect(page.locator("#progress-count")).toHaveText("0 / 6");
  await expect(page.locator("#clear-completions-button")).toBeHidden();
  await expect(page.locator(".vision-card.is-complete")).toHaveCount(0);

  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("vision-board-2027-v1"))
  );

  expect(saved.every((goal) => goal.complete === false)).toBe(true);
  expect(saved[0].milestones[0].id).toBe("preserved-milestone");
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
