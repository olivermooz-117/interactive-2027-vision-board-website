/* VISION BOARD V7 — optional Supabase Auth and manually triggered cloud snapshots. */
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
  if (!status || !store) return;

  let client = null;
  let session = null;
  let busy = false;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function setBusy(value) {
    busy = value;
    ["#cloud-sign-in", "#cloud-sign-up", "#cloud-sign-out", "#cloud-save-button", "#cloud-load-button"].forEach((selector) => {
      const button = $(selector);
      if (button) button.disabled = value || !supabaseReady || (selector !== "#cloud-sign-in" && selector !== "#cloud-sign-up" && !session);
    });
  }

  function updateSession(nextSession) {
    session = nextSession || null;
    const signedIn = Boolean(session && session.user);
    accountLabel.textContent = signedIn ? session.user.email || "Signed in" : "Not connected";
    modePill.textContent = signedIn ? "CLOUD CONNECTED" : (supabaseReady ? "LOCAL MODE" : "LOCAL MODE");
    modePill.classList.toggle("is-connected", signedIn);
    setBusy(busy);
    if (signedIn) setStatus("Signed in. Save or restore your snapshot when you choose.");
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

  async function withBusy(action) {
    if (busy) return;
    setBusy(true);
    try { await action(); }
    catch (error) {
      console.error("Cloud sync action failed.", error);
      setStatus(error.message || "Cloud sync failed. Please try again.", true);
    } finally { setBusy(false); }
  }

  async function signIn() {
    const email = $("#cloud-email").value.trim();
    const password = $("#cloud-password").value;
    if (!email || password.length < 8) throw new Error("Enter your email and a password of at least 8 characters.");
    await withBusy(async () => {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      updateSession(data.session);
      setStatus("Signed in successfully.");
    });
  }

  async function signUp() {
    const email = $("#cloud-email").value.trim();
    const password = $("#cloud-password").value;
    if (!email || password.length < 8) throw new Error("Enter your email and a password of at least 8 characters.");
    await withBusy(async () => {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session) updateSession(data.session);
      else setStatus("Account created. Check your email for the confirmation link, then sign in.");
    });
  }

  async function signOut() {
    await withBusy(async () => {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      updateSession(null);
      setStatus("Signed out. Your local browser data has not been changed.");
    });
  }

  async function saveCloud() {
    if (!session || !session.user) throw new Error("Sign in before saving to the cloud.");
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
    if (!session || !session.user) throw new Error("Sign in before restoring from the cloud.");
    if (!window.confirm("Restore your cloud snapshot over the current goals and weekly journal on this device? Export a local JSON backup first if you may need the current data.")) return;
    await withBusy(async () => {
      const { data, error } = await client.from("vision_board_snapshots")
        .select("payload, updated_at")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (error) throw error;
      if (!data || !data.payload) throw new Error("No cloud snapshot exists for this account yet.");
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
    $("#cloud-auth-form").addEventListener("submit", (event) => event.preventDefault());
    $("#cloud-sign-in").addEventListener("click", () => signIn().catch((error) => setStatus(error.message, true)));
    $("#cloud-sign-up").addEventListener("click", () => signUp().catch((error) => setStatus(error.message, true)));
    $("#cloud-sign-out").addEventListener("click", () => signOut());
    $("#cloud-save-button").addEventListener("click", () => saveCloud());
    $("#cloud-load-button").addEventListener("click", () => loadCloud());
  }

  function init() {
    renderCommandCenter();
    window.addEventListener("visionboard:goals-changed", renderCommandCenter);
    window.addEventListener("visionboard:review-changed", renderCommandCenter);
    window.addEventListener("storage", renderCommandCenter);
    wireButtons();
    if (!supabaseReady) {
      ["#cloud-sign-in", "#cloud-sign-up", "#cloud-sign-out", "#cloud-save-button", "#cloud-load-button"].forEach((selector) => { $(selector).disabled = true; });
      setStatus("Local-only mode. Add your Supabase URL and public anon/publishable key to enable cloud sync.");
      return;
    }
    try {
      client = window.supabase.createClient(config.url, config.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (error) {
      setStatus("Supabase could not be initialized. Check supabase-config.js.", true);
      return;
    }
    client.auth.onAuthStateChange((_event, nextSession) => updateSession(nextSession));
    client.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      updateSession(data.session);
    }).catch((error) => setStatus(error.message || "Could not check Supabase session.", true));
    setStatus("Supabase configured. Sign in or create your account to enable manual sync.");
  }

  window.VisionCloud = { renderCommandCenter };
  init();
})();
