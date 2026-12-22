import { expect } from "@playwright/test";

const SUPABASE_TEST_DOUBLE = String.raw`(() => {
  const calls = [];
  const listeners = [];
  let session = null;
  let savedSnapshot = null;
  const makeUser = (email) => ({ id: "playwright-user-001", email });
  const emit = (event, nextSession) => {
    session = nextSession;
    listeners.forEach((listener) => listener(event, nextSession));
  };
  const auth = {
    onAuthStateChange(listener) {
      listeners.push(listener);
      return { data: { subscription: { unsubscribe() {} } } };
    },
    async getSession() {
      return { data: { session }, error: null };
    },
    async signUp(args) {
      calls.push({ method: "signUp", args });
      return { data: { session: null, user: makeUser(args.email) }, error: null };
    },
    async signInWithPassword(args) {
      calls.push({ method: "signInWithPassword", args });
      if (args.email === "bad@example.com") {
        return { data: { session: null, user: null }, error: { message: "Invalid login credentials" } };
      }
      const next = { access_token: "playwright-test-token", user: makeUser(args.email) };
      emit("SIGNED_IN", next);
      return { data: { session: next, user: next.user }, error: null };
    },
    async resetPasswordForEmail(email, options) {
      calls.push({ method: "resetPasswordForEmail", args: { email, options } });
      return { data: {}, error: null };
    },
    async updateUser(args) {
      calls.push({ method: "updateUser", args: { password: "[redacted]" } });
      return { data: { user: session ? session.user : null }, error: null };
    },
    async signOut() {
      calls.push({ method: "signOut", args: {} });
      emit("SIGNED_OUT", null);
      return { error: null };
    }
  };
  const client = {
    auth,
    from(table) {
      return {
        async upsert(row, options) {
          calls.push({ method: "upsert", table, args: { user_id: row.user_id, options } });
          savedSnapshot = { payload: row.payload, updated_at: row.updated_at };
          return { error: null };
        },
        select() { return this; },
        eq() { return this; },
        async maybeSingle() {
          calls.push({ method: "maybeSingle", table, args: {} });
          return { data: savedSnapshot, error: null };
        }
      };
    }
  };
  window.__visionBoardSupabaseTest = {
    calls,
    getSnapshot: () => savedSnapshot,
    setRecoverySession(email = "recovery@example.com") {
      const next = { access_token: "recovery-test-token", user: makeUser(email) };
      emit("PASSWORD_RECOVERY", next);
    }
  };
  window.supabase = { createClient: () => client };
})();`;

export async function prepareApp(page) {
  await page.addInitScript(() => {
    try {
      if (sessionStorage.getItem("__visionBoardPlaywrightInitialized") !== "true") {
        localStorage.clear();
        sessionStorage.clear();
        sessionStorage.setItem("__visionBoardPlaywrightInitialized", "true");
      }
    } catch (error) {
      // Storage may be unavailable before the first same-origin document exists.
    }
    window.__printWasCalled = false;
    window.__sharedPortfolioPayload = null;
    window.__openedUrls = [];
    window.print = () => { window.__printWasCalled = true; };
    window.open = (url, target, features) => {
      window.__openedUrls.push({ url: String(url), target, features });
      return null;
    };
    try {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (payload) => { window.__sharedPortfolioPayload = payload; }
      });
    } catch (error) {
      // The portfolio test will use its clipboard/prompt fallback when unsupported.
    }
  });

  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript; charset=utf-8",
      body: SUPABASE_TEST_DOUBLE
    });
  });
  await page.route("https://images.unsplash.com/**", (route) => route.abort());
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await page.route("https://fonts.gstatic.com/**", (route) => route.abort());

  await page.goto("/");
  await expect(page.locator(".vision-card").first()).toBeVisible();
}

export async function openWorkspace(page) {
  const workspace = page.locator("#workspace-tools");
  if (!(await workspace.getAttribute("open"))) {
    await workspace.locator(":scope > summary").click();
  }
  await expect(workspace).toHaveAttribute("open", "");
}

export async function planningMonth(page) {
  return page.evaluate(() => {
    const now = new Date();
    const month = now.getFullYear() < 2027 ? 1 : now.getFullYear() > 2027 ? 12 : now.getMonth() + 1;
    return `2027-${String(month).padStart(2, "0")}`;
  });
}

export async function signInWithTestAccount(page, email = "tester@example.com") {
  await page.locator("#account-login-button").click();
  await expect(page.locator("#account-dialog")).toBeVisible();
  await page.locator("#account-email").fill(email);
  await page.locator("#account-password").fill("StrongTestPassword123!");
  await page.locator("#account-submit").click();
  await expect(page.locator("#account-dialog")).toBeHidden();
  await expect(page.locator("#account-signed-in")).toBeVisible();
}
