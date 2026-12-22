import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { prepareApp, openWorkspace } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
});

test("exports a JSON backup containing goals and weekly review data", async ({ page }) => {
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#export-button").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("2027-vision-board.json");
  const path = await download.path();
  const backup = JSON.parse(await readFile(path, "utf8"));
  expect(backup.schemaVersion).toBe(1);
  expect(backup.goals).toHaveLength(6);
  expect(backup.weeklyReview).toHaveProperty("tasks");
  expect(backup.weeklyReview).toHaveProperty("reflections");
});

test("imports a valid JSON backup and rejects invalid JSON without replacing the board", async ({ page }) => {
  const originalGoals = await page.evaluate(() => JSON.parse(localStorage.getItem("vision-board-2027-v1")));
  const payload = {
    schemaVersion: 1,
    title: "2027 — The Year I Level Up",
    mantra: "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
    goals: originalGoals.map((goal, index) => index === 0 ? { ...goal, title: "Imported test goal" } : goal),
    weeklyReview: {
      schemaVersion: 1,
      tasks: [{
        id: "imported-task-001",
        date: "2027-02-03",
        goalId: "career",
        title: "Imported weekly action",
        note: "Restored with the backup.",
        complete: false,
        completedAt: null,
        createdAt: "2027-01-01T10:00:00.000Z"
      }],
      reflections: {
        "2027-02-01": { win: "Imported reflection win", blocker: "Imported blocker", next: "Imported next step" }
      }
    }
  };
  await page.locator("#import-file").setInputFiles({
    name: "playwright-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(payload))
  });
  await expect(page.locator(".vision-card .card-title").first()).toHaveText("Imported test goal");
  const restoredReview = await page.evaluate(() => JSON.parse(localStorage.getItem("vision-board-weekly-review-v1")));
  expect(restoredReview.tasks[0].title).toBe("Imported weekly action");
  expect(restoredReview.reflections["2027-02-01"].win).toBe("Imported reflection win");

  await page.locator("#import-file").setInputFiles({
    name: "invalid-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from("{ this is not JSON }")
  });
  await expect(page.locator(".vision-card .card-title").first()).toHaveText("Imported test goal");
});

test("full reset restores starter goals and clears weekly actions and reflections", async ({ page }) => {
  await openWorkspace(page);
  await page.locator("#review-task-goal").selectOption("career");
  await page.locator("#review-task-date").fill("2027-02-03");
  await page.locator("#review-task-title").fill("Action to clear on reset");
  await page.locator('#review-task-form button[type="submit"]').click();
  await page.locator("#review-win").fill("Reflection to clear on reset");
  await page.locator('#review-reflection-form button[type="submit"]').click();

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reset-board-button").click();

  await expect(page.locator(".vision-card")).toHaveCount(6);
  await expect(page.locator("#progress-count")).toHaveText("0 / 6");
  const review = await page.evaluate(() => JSON.parse(localStorage.getItem("vision-board-weekly-review-v1")));
  expect(review.tasks).toHaveLength(0);
  expect(Object.keys(review.reflections)).toHaveLength(0);
  const goals = await page.evaluate(() => JSON.parse(localStorage.getItem("vision-board-2027-v1")));
  expect(goals).toHaveLength(6);
  expect(goals.every((goal) => Array.isArray(goal.milestones) && goal.milestones.length === 1)).toBe(true);
});
