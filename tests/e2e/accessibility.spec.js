import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { prepareApp } from "./helpers.js";

test("runs an axe WCAG accessibility audit and records every finding", async ({ page }, testInfo) => {
  await prepareApp(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  await testInfo.attach("axe-accessibility-report.json", {
    body: Buffer.from(JSON.stringify(results, null, 2)),
    contentType: "application/json"
  });

  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    description: violation.description,
    nodes: violation.nodes.length
  }));
  console.log("Axe accessibility findings:", JSON.stringify(summary));

  // This first gate blocks critical failures while preserving the complete
  // report for all serious/moderate/minor findings so they can be fixed next.
  const critical = results.violations.filter((violation) => violation.impact === "critical");
  expect(critical, `Critical accessibility violations: ${JSON.stringify(summary)}`).toHaveLength(0);
});

test("keeps the main content and account controls usable at a mobile viewport", async ({ page }) => {
  await prepareApp(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#account-login-button")).toBeVisible();
  await expect(page.locator("#account-signup-button")).toBeVisible();
  await expect(page.locator(".vision-card")).toHaveCount(6);
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page, `Unexpected horizontal overflow: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport + 1);
});
