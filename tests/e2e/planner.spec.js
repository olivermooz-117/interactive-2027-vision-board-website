import { test, expect } from "@playwright/test";
import { prepareApp, openWorkspace, planningMonth } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
  await openWorkspace(page);
});

test("Planning workspace navigation opens the collapsed workspace", async ({ page }) => {
  const workspace = page.locator("#workspace-tools");
  await workspace.evaluate((element) => {
    element.open = false;
  });
  await expect(workspace).not.toHaveAttribute("open", "");

  await page.locator('.workspace-nav a[href="#workspace-tools"]').click();

  await expect(workspace).toHaveAttribute("open", "");
  await expect(page.locator("#command-center")).toBeVisible();
});

test("adds, completes, filters, and deletes a monthly milestone", async ({ page }) => {
  const month = await planningMonth(page);
  await page.locator("#milestone-goal").selectOption("career");
  await page.locator("#milestone-month").fill(month);
  await page.locator("#milestone-title").fill("Playwright end-to-end milestone");
  await page.locator("#milestone-notes").fill("Created by the automated quality suite.");
  await page.locator('#milestone-form button[type="submit"]').click();

  const row = page.locator("#milestone-timeline .milestone-item").filter({ hasText: "Playwright end-to-end milestone" });
  await expect(row).toBeVisible();
  await page.locator("#timeline-filter").selectOption(month);
  await expect(row).toBeVisible();

  await row.locator('button[data-milestone-action="toggle"]').click();
  await expect(row.locator(".milestone-status-label")).toHaveText("COMPLETED");

  page.once("dialog", (dialog) => dialog.accept());
  await row.locator('button[data-milestone-action="delete"]').click();
  await expect(row).toHaveCount(0);
});

test("updates goal timeline and analytics after a new milestone", async ({ page }) => {
  const month = await planningMonth(page);
  await page.locator("#milestone-goal").selectOption("portfolio");
  await page.locator("#milestone-month").fill(month);
  await page.locator("#milestone-title").fill("Publish a tested public repository");
  await page.locator('#milestone-form button[type="submit"]').click();
  await expect(page.locator("#analytics-total")).not.toHaveText("0");
  await expect(page.locator('.vision-card[data-id="portfolio"] .goal-milestones')).toBeVisible();
});
