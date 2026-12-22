/* VISION BOARD V8 — Supabase accounts and manually triggered private snapshots. */
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const store = window.VisionBoardStore;
  const reviewStore = window.VisionReviewStore;
  const config = window.VISION_SUPABASE_CONFIG || {};
  const supabaseReady = Boolean(config.url && config.anonKey && window.supabase && typeof window.supabase.createClient === "function");

  const status = $("#cloud-sync-status");
  const accountLabel = $("#cloud-account-label");
  const modePill = $("#cloud-mode-pill");
  const authDialog = $("#account-dialog");
  const authForm = $("#account-form");
  const authEmail = $("#account-email");
  const authPassword = $("#account-password");
  const authConfirm = $("#account-confirm-password");
  const authStatus = $("#account-status");
  const authSubmit = $("#account-submit");
  const authConfirmWrap = $("#account-confirm-wrap");
  const authModeSwitch = $("#account-mode-switch");
  const accountGuestActions = $("#account-auth-actions");
  const accountSignedIn = $("#account-signed-in");
  const accountEmailLabel = $("#account-email-label");

  if (!status || !store) return;

  let client = null;
  let session = null;
  let busy = false;
  let authMode = "login";

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function setAccountStatus(message, isError = false) {
    if (!authStatus) return;
    authStatus.textContent = message;
    authStatus.classList.toggle("is-error", isError);
  }

  function setBusy(value) {
    busy = value;
    const signedIn = Boolean(session && session.user);
    const setDisabled = (selector, disabled) => {
      const element = $(selector);
      if (element) element.disabled = disabled;
    };
    ["#account-login-button", "#account-signup-button", "#account-mode-login", "#account-mode-signup", "#account-forgot-password"].forEach((selector) => setDisabled(selector, value));
    setDisabled("#account-submit", value || !supabaseReady);
    setDisabled("#account-signout-button", value || !signedIn || !supabaseReady);
    setDisabled("#cloud-save-button", value || !signedIn || !supabaseReady);
    setDisabled("#cloud-load-button", value || !signedIn || !supabaseReady);
  }

  function authRedirectUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    return url.href;
  }

  function setAuthMode(nextMode, preserveStatus = false) {
    if (!["login", "signup", "recovery"].includes(nextMode)) nextMode = "login";
    authMode = nextMode;
    const isSignup = nextMode === "signup";
    const isRecovery = nextMode === "recovery";
    const confirmRequired = isSignup || isRecovery;

    $("#account-dialog-title").textContent = isSignup ? "Create your account." : isRecovery ? "Choose a new password." : "Welcome back.";
    $("#account-dialog-copy").textContent = isSignup
      ? "Create an account to save your 2027 board across devices."
      : isRecovery
        ? "Choose a new password for your account."
        : "Log in to access your account’s saved board.";

    if (authModeSwitch) authModeSwitch.hidden = isRecovery;
    const loginTab = $("#account-mode-login");
    const signupTab = $("#account-mode-signup");
    if (loginTab) loginTab.setAttribute("aria-pressed", String(nextMode === "login"));
    if (signupTab) signupTab.setAttribute("aria-pressed", String(isSignup));
    if (authConfirmWrap) authConfirmWrap.hidden = !confirmRequired;
    // A recovery link already authenticates the user. Do not require their email again.
    const emailLabel = document.querySelector('label[for="account-email"]');
    if (authEmail) {
      authEmail.required = !isRecovery;
      authEmail.hidden = isRecovery;
    }
    if (emailLabel) emailLabel.hidden = isRecovery;
    if (authConfirm) {
      authConfirm.required = confirmRequired;
      authConfirm.value = "";
    }
    if (authPassword) {
      authPassword.value = "";
      authPassword.autocomplete = nextMode === "login" ? "current-password" : "new-password";
      authPassword.placeholder = isRecovery ? "Enter your new password" : "At least 8 characters";
    }
    if (authSubmit) authSubmit.textContent = isSignup ? "Create account" : isRecovery ? "Update password" : "Log in";
    const forgotButton = $("#account-forgot-password");
    if (forgotButton) forgotButton.hidden = isSignup || isRecovery;
    if (!preserveStatus) {
      setAccountStatus(!supabaseReady
        ? "Account access is not configured yet. Check supabase-config.js and the Supabase project settings."
        : isSignup
          ? "Use a valid email and a password of at least 8 characters."
          : isRecovery
            ? "Use a new password of at least 8 characters."
            : "Your board continues to work locally without an account.");
    }
  }

  function openAccountDialog(mode = "login") {
    if (!authDialog) {
      setStatus("The account dialog is missing from index.html. Apply the account patch again.", true);
      return;
    }
    setAuthMode(mode);
    if (!authDialog.open) authDialog.showModal();
    if (authEmail && mode !== "recovery") authEmail.focus();
    else if (authPassword) authPassword.focus();
  }

  function updateAccountHeader() {
    const signedIn = Boolean(session && session.user);
    if (accountGuestActions) accountGuestActions.hidden = signedIn;
    if (accountSignedIn) accountSignedIn.hidden = !signedIn;
    if (accountEmailLabel) accountEmailLabel.textContent = signedIn ? (session.user.email || "Signed in") : "";
    if (accountLabel) accountLabel.textContent = signedIn ? (session.user.email || "Signed in") : "Not connected";
    if (modePill) {
      modePill.textContent = signedIn ? "ACCOUNT CONNECTED" : "LOCAL MODE";
      modePill.classList.toggle("is-connected", signedIn);
    }
    setBusy(busy);
  }

  function updateSession(nextSession) {
    session = nextSession || null;
    updateAccountHeader();
    if (session && session.user) setStatus("Signed in. Your cloud snapshot is private to this account; save or restore it when you choose.");
    else setStatus(supabaseReady ? "Not signed in. Your board is still available in this browser." : "Local-only mode. Configure Supabase to enable accounts and cloud sync.");
  }

  async function withBusy(action) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      console.error("Cloud sync action failed.", error);
      setStatus(error.message || "Cloud sync failed. Please try again.", true);
    } finally {
      setBusy(false);
    }
  }

  async function withAccountBusy(action) {
    if (busy) return;
    setBusy(true);
    setAccountStatus("Please wait…");
    try {
      await action();
    } catch (error) {
      console.error("Account action failed.", error);
      setAccountStatus(error.message || "The account action failed. Please try again.", true);
    } finally {
      setBusy(false);
    }
  }

  function currentSnapshot() {
    if (!reviewStore || typeof reviewStore.exportData !== "function") throw new Error("Weekly review data is unavailable.");
    return {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      goals: JSON.parse(JSON.stringify(store.getGoals())),
      weeklyReview: reviewStore.exportData()
    };
  }

  function validateSnapshot(payload) {
    if (!payload || typeof payload !== "object" || payload.schemaVersion !== 1 || !Array.isArray(payload.goals)) {
      throw new Error("The cloud snapshot has an unsupported or invalid format.");
    }
    const starters = store.getStarterGoals();
    const ids = payload.goals.map((goal) => goal && goal.id);
    if (payload.goals.length !== starters.length || new Set(ids).size !== starters.length || starters.some((goal) => !ids.includes(goal.id))) {
      throw new Error("The snapshot must contain each of the six original goals exactly once.");
    }
    const goals = payload.goals.map((raw) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("The snapshot contains an invalid goal.");
      const starter = starters.find((goal) => goal.id === raw.id);
      const safeText = (key, max) => typeof raw[key] === "string" && raw[key].trim() ? raw[key].trim().slice(0, max) : starter[key];
      const image = typeof raw.image === "string" ? raw.image : starter.image;
      const httpsImage = /^https:\/\/[^\s"'<>]+$/i.test(image);
      const embeddedImage = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(image);
      if (!httpsImage && !embeddedImage) throw new Error(`Unsupported image format for ${starter.title}.`);
      if (image.length > 5 * 1024 * 1024) throw new Error(`Image data for ${starter.title} is too large.`);
      const milestones = window.normalizeVisionMilestones ? window.normalizeVisionMilestones(raw.milestones) : [];
      return {
        ...starter,
        category: safeText("category", 48),
        title: safeText("title", 48),
        affirmation: safeText("affirmation", 100),
        scene: safeText("scene", 180),
        action: safeText("action", 120),
        image,
        imageAlt: safeText("imageAlt", 160),
        imageCaption: safeText("imageCaption", 64),
        complete: raw.complete === true,
        milestones
      };
    });
    const weeklyReview = reviewStore.normalizeData(payload.weeklyReview || { schemaVersion: 1, tasks: [], reflections: {} });
    return { goals, weeklyReview };
  }

  function renderCommandCenter() {
    const goals = store.getGoals();
    const milestones = goals.flatMap((goal) => (goal.milestones || []).map((item) => ({ ...item, goalTitle: goal.title })));
    const completedMilestones = milestones.filter((item) => item.complete).length;
    const review = reviewStore && reviewStore.exportData ? reviewStore.exportData() : { tasks: [] };
    const tasks = Array.isArray(review.tasks) ? review.tasks : [];
    const completedTasks = tasks.filter((task) => task.complete).length;
    const doneGoals = goals.filter((goal) => goal.complete).length;
    const goalCounts = goals.map((goal) => ({ title: goal.title, done: (goal.milestones || []).filter((item) => item.complete).length, total: (goal.milestones || []).length }));
    goalCounts.sort((a, b) => b.done - a.done || b.total - a.total || a.title.localeCompare(b.title));
    const focus = goalCounts[0] && goalCounts[0].total ? goalCounts[0] : null;
    $("#command-goals-done").textContent = `${doneGoals}/${goals.length}`;
    $("#command-milestone-rate").textContent = `${milestones.length ? Math.round(completedMilestones / milestones.length * 100) : 0}%`;
    $("#command-milestone-count").textContent = `${completedMilestones} of ${milestones.length} milestones`;
    $("#command-actions-done").textContent = `${tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0}%`;
    $("#command-actions-count").textContent = `${completedTasks} of ${tasks.length} actions complete`;
    $("#command-top-focus").textContent = focus ? focus.title : "—";
    $("#command-top-focus-note").textContent = focus ? `${focus.done}/${focus.total} milestones complete` : "Add milestones to see your focus";
    $("#command-center-updated").textContent = `UPDATED ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }

  async function submitAccountForm(event) {
    event.preventDefault();
    if (!supabaseReady || !client) {
      setAccountStatus("Supabase Auth is not ready. Check the project URL, publishable key, and CDN connection.", true);
      return;
    }
    const email = authEmail.value.trim();
    const password = authPassword.value;
    if (authMode !== "recovery" && (!email || !authEmail.checkValidity())) {
      setAccountStatus("Enter a valid email address.", true);
      authEmail.focus();
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setAccountStatus("Use a password between 8 and 128 characters.", true);
      authPassword.focus();
      return;
    }
    if ((authMode === "signup" || authMode === "recovery") && password !== authConfirm.value) {
      setAccountStatus("The passwords do not match. Check both password fields.", true);
      authConfirm.focus();
      return;
    }

    await withAccountBusy(async () => {
      if (authMode === "login") {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        updateSession(data.session);
        authDialog.close();
        setStatus("Signed in successfully. Save or restore your board from the cloud panel.");
        return;
      }
      if (authMode === "signup") {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: authRedirectUrl() }
        });
        if (error) throw error;
        if (data.session) {
          updateSession(data.session);
          authDialog.close();
          setStatus("Your account was created and you are signed in. Save your board to the cloud when ready.");
        } else {
          setAuthMode("login", true);
          authPassword.value = "";
          authConfirm.value = "";
          setAccountStatus("Account registration was received. Check your email and follow the confirmation link before logging in. If no email arrives, check your Supabase SMTP and redirect settings.");
        }
        return;
      }
      if (authMode === "recovery") {
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        authDialog.close();
        authPassword.value = "";
        authConfirm.value = "";
        setStatus("Your password has been updated. You can now log in with the new password.");
      }
    });
  }

  async function sendPasswordReset() {
    if (!supabaseReady || !client) {
      setAccountStatus("Supabase Auth is not configured yet.", true);
      return;
    }
    const email = authEmail.value.trim();
    if (!email || !authEmail.checkValidity()) {
      setAccountStatus("Enter your account email first, then choose Forgot password?", true);
      authEmail.focus();
      return;
    }
    await withAccountBusy(async () => {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl() });
      if (error) throw error;
      setAccountStatus("If an account exists for that address, a password-reset email will arrive shortly. Open its link on this website to choose a new password.");
    });
  }

  async function signOut() {
    await withBusy(async () => {
      if (!client) throw new Error("Supabase Auth is not configured.");
      const { error } = await client.auth.signOut();
      if (error) throw error;
      updateSession(null);
      setStatus("Signed out. Your local browser board remains on this device; cloud data was not deleted.");
    });
  }

  async function saveCloud() {
    if (!session || !session.user) throw new Error("Log in before saving to the cloud.");
    await withBusy(async () => {
      const payload = currentSnapshot();
      const serialized = JSON.stringify(payload);
      if (serialized.length > 5 * 1024 * 1024) throw new Error("This snapshot is larger than 5 MB. Reduce custom photo sizes before syncing.");
      const { error } = await client.from("vision_board_snapshots").upsert({
        user_id: session.user.id,
        payload,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (error) throw error;
      setStatus(`Cloud snapshot saved at ${new Date().toLocaleString()}.`);
    });
  }

  async function loadCloud() {
    if (!session || !session.user) throw new Error("Log in before restoring from the cloud.");
    if (!window.confirm("Restore this account’s cloud snapshot over the current goals and weekly journal on this device? Export a local JSON backup first if you may need the current data.")) return;
    await withBusy(async () => {
      const { data, error } = await client.from("vision_board_snapshots")
        .select("payload, updated_at")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (error) throw error;
      if (!data || !data.payload) throw new Error("No cloud snapshot exists for this account yet. Save this device’s board first.");
      const snapshot = validateSnapshot(data.payload);
      const previousGoals = JSON.parse(JSON.stringify(store.getGoals()));
      const previousReview = reviewStore.exportData();
      if (!store.updateGoals(snapshot.goals)) throw new Error("Could not restore cloud goals. Your current goals were kept.");
      if (!reviewStore.importData(snapshot.weeklyReview)) {
        store.updateGoals(previousGoals);
        reviewStore.importData(previousReview);
        throw new Error("Could not restore the weekly journal. The previous local data has been restored.");
      }
      renderCommandCenter();
      setStatus(`Cloud snapshot restored from ${new Date(data.updated_at).toLocaleString()}.`);
    });
  }

  function wireButtons() {
    $("#account-login-button").addEventListener("click", () => openAccountDialog("login"));
    $("#account-signup-button").addEventListener("click", () => openAccountDialog("signup"));
    $("#account-mode-login").addEventListener("click", () => setAuthMode("login"));
    $("#account-mode-signup").addEventListener("click", () => setAuthMode("signup"));
    authForm.addEventListener("submit", submitAccountForm);
    $("#account-forgot-password").addEventListener("click", sendPasswordReset);
    $("#account-close-button").addEventListener("click", () => authDialog.close());
    authDialog.addEventListener("click", (event) => { if (event.target === authDialog) authDialog.close(); });
    $("#account-signout-button").addEventListener("click", signOut);
    $("#cloud-save-button").addEventListener("click", saveCloud);
    $("#cloud-load-button").addEventListener("click", loadCloud);
  }

  function init() {
    renderCommandCenter();
    updateAccountHeader();
    window.addEventListener("visionboard:goals-changed", renderCommandCenter);
    window.addEventListener("visionboard:review-changed", renderCommandCenter);
    window.addEventListener("storage", renderCommandCenter);
    wireButtons();

    if (!supabaseReady) {
      setStatus("Local-only mode. Add the Supabase project URL and public publishable/anon key to enable accounts and cloud sync.");
      setAccountStatus("Account access is not configured yet. Check supabase-config.js and the Supabase CDN connection.");
      setBusy(false);
      return;
    }

    try {
      client = window.supabase.createClient(config.url, config.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (error) {
      setStatus("Supabase could not be initialized. Check supabase-config.js.", true);
      setAccountStatus("Supabase could not be initialized. Check the project URL and public key.", true);
      return;
    }

    client.auth.onAuthStateChange((event, nextSession) => {
      updateSession(nextSession);
      if (event === "PASSWORD_RECOVERY") openAccountDialog("recovery");
    });
    client.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      updateSession(data.session);
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      if (params.get("type") === "recovery") openAccountDialog("recovery");
    }).catch((error) => setStatus(error.message || "Could not check the Supabase session.", true));
    setStatus("Supabase is configured. Use Log in or Sign up in the top-right corner.");
  }

  window.VisionCloud = { renderCommandCenter, openAccountDialog, getSession: () => session };
  init();
})();
