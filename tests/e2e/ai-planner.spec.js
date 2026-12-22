import { test, expect } from "@playwright/test";
import { prepareApp, openWorkspace, planningMonth } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
  await openWorkspace(page);
});

test("generates a planning brief and applies only selected milestones from a fenced reply", async ({ page }) => {
  const month = await planningMonth(page);
  await page.locator("#ai-plan-goal").selectOption("career");
  await page.locator("#ai-plan-horizon").selectOption("2");
  await page.locator("#ai-plan-focus").fill("Prioritise practical backend and AI/ML applications.");
  await page.locator("#ai-generate-prompt").click();
  await expect(page.locator("#ai-prompt-output")).toHaveValue(/Planning months/);

  const reply = `Sure — here is your plan:\n\n\`\`\`json\n${JSON.stringify({ milestones: [
    { goalId: "career", month, title: "Prepare a tailored AI engineering application", notes: "Use a project-specific CV." },
    { goalId: "career", month, title: "Complete a recruiter follow-up", notes: "Send a concise update." }
  ] }, null, 2)}\n\`\`\``;
  await page.locator("#ai-plan-response").fill(reply);
  await page.locator("#ai-preview-plan").click();
  await expect(page.locator("#ai-plan-preview")).toBeVisible();
  await expect(page.locator("#ai-plan-preview-list .ai-plan-preview-item")).toHaveCount(2);
  await page.locator('#ai-plan-preview-list input[data-ai-preview-index="1"]').uncheck();
  await page.locator("#ai-apply-plan").click();
  await expect(page.locator("#milestone-timeline")).toContainText("Prepare a tailored AI engineering application");
  await expect(page.locator("#milestone-timeline")).not.toContainText("Complete a recruiter follow-up");
});

test("rejects AI suggestions that refer to an unselected goal", async ({ page }) => {
  const month = await planningMonth(page);
  await page.locator("#ai-plan-goal").selectOption("career");
  await page.locator("#ai-plan-response").fill(JSON.stringify({ milestones: [
    { goalId: "financial", month, title: "An unselected financial milestone", notes: "" }
  ] }));
  await page.locator("#ai-preview-plan").click();
  await expect(page.locator("#ai-plan-status")).toContainText("unselected goal");
  await expect(page.locator("#ai-plan-preview")).toBeHidden();
});


test("copies a generated brief to the clipboard", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#ai-generate-prompt").click();
  await expect(page.locator("#ai-copy-prompt")).toBeEnabled();
  await page.locator("#ai-copy-prompt").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("You are a practical goal-planning coach");
});

test("opens ChatGPT from the AI planner", async ({ page }) => {
  await page.locator("#ai-open-chatgpt").click();
  const opened = await page.evaluate(() => window.__openedUrls);
  expect(opened).toHaveLength(1);
  expect(opened[0].url).toBe("https://chatgpt.com/");
  expect(opened[0].features).toContain("noopener");
});
