import { test, expect } from "@playwright/test";
import { prepareApp, openWorkspace } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
  await openWorkspace(page);
});

test("adds, completes, and deletes a weekly action", async ({ page }) => {
  await page.locator("#review-week-anchor").fill("2027-02-03");
  await page.locator("#review-week-anchor").dispatchEvent("change");
  await page.locator("#review-task-goal").selectOption("career");
  await page.locator("#review-task-date").fill("2027-02-03");
  await page.locator("#review-task-title").fill("Send one tailored engineering application");
  await page.locator("#review-task-note").fill("Automated test action.");
  await page.locator('#review-task-form button[type="submit"]').click();

  const task = page.locator("#review-task-list .review-task-item").filter({ hasText: "Send one tailored engineering application" });
  await expect(task).toBeVisible();
  await task.locator('input[data-review-action="toggle"]').check();
  await expect(task).toHaveClass(/is-complete/);

  page.once("dialog", (dialog) => dialog.accept());
  await task.locator('button[data-review-action="delete"]').click();
  await expect(task).toHaveCount(0);
});

test("saves a weekly reflection in local storage", async ({ page }) => {
  await page.locator("#review-win").fill("Finished a meaningful test task.");
  await page.locator("#review-blocker").fill("No blocker recorded.");
  await page.locator("#review-next").fill("Continue validating the app.");
  await page.locator('#review-reflection-form button[type="submit"]').click();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("vision-board-weekly-review-v1")));
  expect(Object.values(saved.reflections).some((entry) => entry.win === "Finished a meaningful test task.")).toBe(true);
});
