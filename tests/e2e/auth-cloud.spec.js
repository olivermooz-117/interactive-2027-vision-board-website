import { test, expect } from "@playwright/test";
import { prepareApp, openWorkspace, signInWithTestAccount } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await prepareApp(page);
});

test("top-right Log in and Sign up buttons open the matching account dialog modes", async ({ page }) => {
  await expect(page.locator("#account-login-button")).toBeVisible();
  await expect(page.locator("#account-signup-button")).toBeVisible();
  await page.locator("#account-signup-button").click();
  await expect(page.locator("#account-dialog")).toBeVisible();
  await expect(page.locator("#account-dialog-title")).toContainText("Create your account");
  await expect(page.locator("#account-confirm-wrap")).toBeVisible();
  await page.locator("#account-close-button").click();
  await page.locator("#account-login-button").click();
  await expect(page.locator("#account-dialog-title")).toContainText("Welcome back");
  await expect(page.locator("#account-confirm-wrap")).toBeHidden();
});

test("sign-up validates matching passwords and sends a registration request", async ({ page }) => {
  await page.locator("#account-signup-button").click();
  await page.locator("#account-email").fill("new-user@example.com");
  await page.locator("#account-password").fill("StrongTestPassword123!");
  await page.locator("#account-confirm-password").fill("DifferentTestPassword123!");
  await page.locator("#account-submit").click();
  await expect(page.locator("#account-status")).toContainText("passwords do not match");
  expect(await page.evaluate(() => window.__visionBoardSupabaseTest.calls.some((call) => call.method === "signUp"))).toBe(false);

  await page.locator("#account-confirm-password").fill("StrongTestPassword123!");
  await page.locator("#account-submit").click();
  await expect(page.locator("#account-status")).toContainText("Check your email");
  const signupCall = await page.evaluate(() => window.__visionBoardSupabaseTest.calls.find((call) => call.method === "signUp"));
  expect(signupCall.args.email).toBe("new-user@example.com");
  expect(signupCall.args.options.emailRedirectTo).toContain("127.0.0.1:4173");
});

test("login, signed-in header, and sign-out update account state", async ({ page }) => {
  await signInWithTestAccount(page, "member@example.com");
  await expect(page.locator("#account-email-label")).toHaveText("member@example.com");
  await page.locator("#account-signout-button").click();
  await expect(page.locator("#account-auth-actions")).toBeVisible();
  await expect(page.locator("#account-signed-in")).toBeHidden();
  const signOutCall = await page.evaluate(() => window.__visionBoardSupabaseTest.calls.find((call) => call.method === "signOut"));
  expect(signOutCall).toBeTruthy();
});

test("shows a useful message for invalid login credentials", async ({ page }) => {
  await page.locator("#account-login-button").click();
  await page.locator("#account-email").fill("bad@example.com");
  await page.locator("#account-password").fill("WrongPassword123!");
  await page.locator("#account-submit").click();
  await expect(page.locator("#account-status")).toContainText("Invalid login credentials");
  await expect(page.locator("#account-dialog")).toBeVisible();
});

test("requests password recovery without revealing whether an email is registered", async ({ page }) => {
  await page.locator("#account-login-button").click();
  await page.locator("#account-email").fill("member@example.com");
  await page.locator("#account-forgot-password").click();
  await expect(page.locator("#account-status")).toContainText("If an account exists");
  const resetCall = await page.evaluate(() => window.__visionBoardSupabaseTest.calls.find((call) => call.method === "resetPasswordForEmail"));
  expect(resetCall.args.email).toBe("member@example.com");
});

test("saves and restores the current user's cloud snapshot", async ({ page }) => {
  await signInWithTestAccount(page);
  await openWorkspace(page);
  await page.locator("#cloud-save-button").click();
  await expect(page.locator("#cloud-sync-status")).toContainText("Cloud snapshot saved");
  const saved = await page.evaluate(() => window.__visionBoardSupabaseTest.getSnapshot());
  expect(saved.payload.goals).toHaveLength(6);

  const firstCard = page.locator(".vision-card").first();
  await firstCard.locator('button[data-action="edit"]').click();
  await page.locator("#edit-title").fill("Local edit after cloud save");
  await page.locator('#edit-form button[type="submit"]').click();
  await expect(page.locator(".vision-card .card-title").first()).toHaveText("Local edit after cloud save");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#cloud-load-button").click();
  await expect(page.locator("#cloud-sync-status")).toContainText("Cloud snapshot restored");
  await expect(page.locator(".vision-card .card-title").first()).not.toHaveText("Local edit after cloud save");
});


test("handles a password recovery callback and updates the password", async ({ page }) => {
  await page.evaluate(() => window.__visionBoardSupabaseTest.setRecoverySession());
  await expect(page.locator("#account-dialog")).toBeVisible();
  await expect(page.locator("#account-dialog-title")).toContainText("Choose a new password");
  await expect(page.locator("#account-confirm-wrap")).toBeVisible();
  await page.locator("#account-password").fill("NewStrongPassword123!");
  await page.locator("#account-confirm-password").fill("NewStrongPassword123!");
  await page.locator("#account-submit").click();

  // Wait for the async auth request explicitly. If the form rejects the request,
  // include its visible status message so the failure identifies the real cause.
  const updateCall = await page.waitForFunction(
    () => window.__visionBoardSupabaseTest.calls.some((call) => call.method === "updateUser"),
    null,
    { timeout: 10000 }
  ).catch(async () => {
    const status = await page.locator("#account-status").textContent().catch(() => "status unavailable");
    throw new Error(`Password recovery did not call Supabase updateUser. Account status: ${status}`);
  });
  expect(updateCall).toBeTruthy();
  await expect(page.locator("#cloud-sync-status")).toContainText("password has been updated");
  await expect(page.locator("#account-dialog")).toBeHidden();
});
