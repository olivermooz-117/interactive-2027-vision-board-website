/* VISION BOARD V4 — goals workspace, milestones, analytics and read-only portfolio sharing. */
(() => {
  "use strict";

  const store = window.VisionBoardStore;
  if (!store) {
    console.error("Vision Board store is unavailable. The planner was not initialized.");
    return;
  }

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const STARTER_MILESTONES = {
    career: "Tailor my CV and submit three AI/ML or backend engineering applications.",
    "ai-engineering": "Ship an end-to-end ML project with evaluation metrics, tests, and a deployable demo.",
    portfolio: "Publish one GitHub repository with tests, setup documentation, and a working demo.",
    financial: "Track spending for 30 days and automate an affordable payday savings transfer.",
    global: "Shortlist ten international remote roles and send three tailored applications.",
    growth: "Build a weekly routine for focused learning, movement, rest, and relationships."
  };
  const STARTER_SEED_KEY = "vision-board-planner-seeded-v1";
  const MAX_MILESTONES_PER_GOAL = 60;
  const YEAR_PREFIX = "2027-";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function text(value, max = 180) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  }

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `milestone-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function normalizeVisionMilestones(rawMilestones) {
    if (!Array.isArray(rawMilestones)) return [];
    return rawMilestones.slice(0, MAX_MILESTONES_PER_GOAL).flatMap((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return [];
      const month = text(item.month, 7);
      const title = text(item.title, 100);
      if (!/^2027-(0[1-9]|1[0-2])$/.test(month) || !title) return [];
      return [{
        id: text(item.id, 80) || makeId(),
        month,
        title,
        notes: text(item.notes, 180),
        complete: item.complete === true,
        createdAt: text(item.createdAt, 40) || new Date().toISOString(),
        completedAt: item.complete === true ? (text(item.completedAt, 40) || null) : null
      }];
    });
  }

  window.normalizeVisionMilestones = normalizeVisionMilestones;

  function monthLabel(value) {
    const match = /^2027-(\d{2})$/.exec(value || "");
    return match ? `${MONTHS[Number(match[1]) - 1]} 2027` : "Unscheduled";
  }

  function currentGoals() {
    return store.getGoals().map((goal) => ({
      ...goal,
      milestones: normalizeVisionMilestones(goal.milestones)
    }));
  }

  function updateGoals(mutator, successMessage) {
    const updated = store.updateGoals((existing) => mutator(existing.map((goal) => ({
      ...goal,
      milestones: normalizeVisionMilestones(goal.milestones)
    }))));
    if (updated && successMessage) showPlannerToast(successMessage);
    return updated;
  }

  function showPlannerToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showPlannerToast.timer);
    showPlannerToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
  }

  function monthNumber(value) {
    const match = /^2027-(\d{2})$/.exec(value || "");
    return match ? Number(match[1]) : 0;
  }

  function allMilestones(goals = currentGoals()) {
    return goals.flatMap((goal) => (goal.milestones || []).map((milestone) => ({
      ...milestone,
      goalId: goal.id,
      goalTitle: goal.title,
      category: goal.category
    })));
  }

  function renderGoalCardTimelines() {
    const goals = currentGoals();
    goals.forEach((goal) => {
      const card = $(`.vision-card[data-id="${CSS.escape(goal.id)}"]`);
      const content = card && $(".card-content", card);
      if (!content) return;
      const existing = $(".goal-milestones", content);
      if (existing) existing.remove();

      const milestones = [...goal.milestones].sort((a, b) => monthNumber(a.month) - monthNumber(b.month));
      const details = document.createElement("details");
      details.className = "goal-milestones";
      const summary = document.createElement("summary");
      summary.innerHTML = `<span>GOAL TIMELINE</span><b>${milestones.filter((item) => item.complete).length}/${milestones.length}</b>`;
      details.appendChild(summary);

      const list = document.createElement("div");
      list.className = "goal-milestone-list";
      if (!milestones.length) {
        const empty = document.createElement("p");
        empty.className = "goal-milestone-empty";
        empty.textContent = "No milestones yet. Add the first one in your monthly roadmap.";
        list.appendChild(empty);
      } else {
        milestones.forEach((milestone) => {
          const row = document.createElement("div");
          row.className = `goal-milestone-row${milestone.complete ? " is-done" : ""}`;
          const month = document.createElement("span");
          month.className = "goal-milestone-month";
          month.textContent = MONTHS[monthNumber(milestone.month) - 1].slice(0, 3).toUpperCase();
          const title = document.createElement("span");
          title.className = "goal-milestone-title";
          title.textContent = milestone.title;
          const status = document.createElement("span");
          status.className = "goal-milestone-status";
          status.textContent = milestone.complete ? "DONE" : "PLANNED";
          row.append(month, title, status);
          list.appendChild(row);
        });
      }
      details.appendChild(list);
      const footer = $(".card-footer", content);
      if (footer) footer.insertAdjacentElement("beforebegin", details);
      else content.appendChild(details);
    });
  }

  function renderGoalSelect() {
    const select = $("#milestone-goal");
    if (!select) return;
    const previous = select.value;
    select.innerHTML = currentGoals().map((goal) => `<option value="${escapeHtml(goal.id)}">${escapeHtml(goal.title)}</option>`).join("");
    if (currentGoals().some((goal) => goal.id === previous)) select.value = previous;
  }

  function renderFilterOptions() {
    const filter = $("#timeline-filter");
    if (!filter || filter.dataset.ready === "true") return;
    MONTHS.forEach((month, index) => {
      const option = document.createElement("option");
      option.value = `${YEAR_PREFIX}${String(index + 1).padStart(2, "0")}`;
      option.textContent = month;
      filter.appendChild(option);
    });
    filter.dataset.ready = "true";
  }

  function renderAnalytics() {
    const goals = currentGoals();
    const milestones = allMilestones(goals);
    const completed = milestones.filter((item) => item.complete).length;
    const remaining = milestones.length - completed;
    const rate = milestones.length ? Math.round((completed / milestones.length) * 100) : 0;

    $("#analytics-total").textContent = String(milestones.length);
    $("#analytics-completed").textContent = String(completed);
    $("#analytics-remaining").textContent = String(remaining);
    $("#analytics-rate").textContent = `${rate}%`;
    $("#analytics-rate-caption").textContent = milestones.length ? `${completed} of ${milestones.length} milestones complete` : "Add your first milestone";

    $("#monthly-analytics").innerHTML = MONTHS.map((month, index) => {
      const monthKey = `${YEAR_PREFIX}${String(index + 1).padStart(2, "0")}`;
      const items = milestones.filter((item) => item.month === monthKey);
      const done = items.filter((item) => item.complete).length;
      const percent = items.length ? Math.round((done / items.length) * 100) : 0;
      return `<div class="month-analytics-row"><span class="month-analytics-label">${month.slice(0, 3)}</span><div class="month-analytics-track" role="progressbar" aria-label="${month} milestone completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><strong>${done}/${items.length}</strong></div>`;
    }).join("");

    $("#goal-analytics").innerHTML = goals.map((goal) => {
      const total = goal.milestones.length;
      const done = goal.milestones.filter((item) => item.complete).length;
      const percent = total ? Math.round((done / total) * 100) : 0;
      return `<div class="goal-analytics-row"><div class="goal-analytics-top"><span>${escapeHtml(goal.title)}</span><strong>${done}/${total}</strong></div><div class="goal-analytics-track" role="progressbar" aria-label="${escapeHtml(goal.title)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div></div>`;
    }).join("");
  }

  function renderTimeline() {
    const container = $("#milestone-timeline");
    if (!container) return;
    const filter = $("#timeline-filter").value;
    const items = allMilestones().filter((item) => filter === "all" || item.month === filter)
      .sort((a, b) => monthNumber(a.month) - monthNumber(b.month) || a.goalTitle.localeCompare(b.goalTitle));

    if (!items.length) {
      container.innerHTML = `<div class="timeline-empty"><span class="timeline-empty-mark">✳</span><h3>No milestones here yet.</h3><p>Add a specific outcome above. Small, clear commitments make big goals easier to act on.</p></div>`;
      return;
    }

    let activeMonth = "";
    const chunks = [];
    items.forEach((item) => {
      if (item.month !== activeMonth) {
        activeMonth = item.month;
        chunks.push(`<div class="timeline-month-heading"><span>${escapeHtml(monthLabel(activeMonth))}</span><i></i></div>`);
      }
      const overdue = !item.complete && item.month < currentMonthKey();
      chunks.push(`<article class="milestone-item${item.complete ? " is-complete" : ""}${overdue ? " is-overdue" : ""}" data-goal-id="${escapeHtml(item.goalId)}" data-milestone-id="${escapeHtml(item.id)}">
        <span class="milestone-state-dot" aria-hidden="true"></span>
        <div class="milestone-item-copy"><span class="milestone-goal-label">${escapeHtml(item.category)} · ${escapeHtml(item.goalTitle)}</span><h4>${escapeHtml(item.title)}</h4>${item.notes ? `<p>${escapeHtml(item.notes)}</p>` : ""}<span class="milestone-status-label">${item.complete ? "COMPLETED" : overdue ? "PAST MONTH · STILL OPEN" : "PLANNED"}</span></div>
        <div class="milestone-item-actions"><button type="button" class="small-control" data-milestone-action="toggle">${item.complete ? "REOPEN" : "MARK DONE"}</button><button type="button" class="small-control milestone-delete" data-milestone-action="delete" aria-label="Delete milestone ${escapeHtml(item.title)}">DELETE</button></div>
      </article>`);
    });
    container.innerHTML = chunks.join("");
  }

  function currentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }

  function seedInitialMilestones() {
    const seedKey = STARTER_SEED_KEY;
    try {
      if (localStorage.getItem(seedKey) === "true") return;
      const suggested = STARTER_MILESTONES;
      const goals = currentGoals();
      const seeded = goals.map((goal) => goal.milestones.length ? goal : ({
        ...goal,
        milestones: [{
          id: makeId(),
          month: "2027-01",
          title: suggested[goal.id] || `Define the first action for ${goal.title}.`,
          notes: "Suggested starter milestone — edit or delete it to make the plan yours.",
          complete: false,
          createdAt: new Date().toISOString(),
          completedAt: null
        }]
      }));
      if (store.updateGoals(seeded)) {
        localStorage.setItem(seedKey, "true");
        showPlannerToast("Added one suggested January milestone per goal. Make each one yours.");
      }
    } catch (error) {
      console.warn("Could not seed starter milestones.", error);
    }
  }

  function renderWorkspace() {
    renderGoalSelect();
    renderFilterOptions();
    renderAnalytics();
    renderTimeline();
    renderGoalCardTimelines();
  }

  function addMilestone(event) {
    event.preventDefault();
    const goalId = $("#milestone-goal").value;
    const month = $("#milestone-month").value;
    const title = text($("#milestone-title").value, 100);
    const notes = text($("#milestone-notes").value, 180);
    if (!/^2027-(0[1-9]|1[0-2])$/.test(month)) {
      showPlannerToast("Choose a month in 2027.");
      return;
    }
    if (!title) {
      showPlannerToast("Give the milestone a clear name.");
      $("#milestone-title").focus();
      return;
    }
    const result = updateGoals((goals) => goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      const milestones = normalizeVisionMilestones(goal.milestones);
      if (milestones.length >= MAX_MILESTONES_PER_GOAL) throw new Error("This goal has reached its milestone limit.");
      return { ...goal, milestones: [...milestones, { id: makeId(), month, title, notes, complete: false, createdAt: new Date().toISOString(), completedAt: null }] };
    }), "Milestone added to your roadmap.");
    if (result) {
      $("#milestone-title").value = "";
      $("#milestone-notes").value = "";
      $("#timeline-filter").value = "all";
    }
  }

  function handleTimelineAction(event) {
    const button = event.target.closest("button[data-milestone-action]");
    if (!button) return;
    const row = button.closest("[data-goal-id][data-milestone-id]");
    if (!row) return;
    const { goalId, milestoneId } = row.dataset;
    const action = button.dataset.milestoneAction;
    if (action === "toggle") {
      updateGoals((goals) => goals.map((goal) => goal.id !== goalId ? goal : {
        ...goal,
        milestones: normalizeVisionMilestones(goal.milestones).map((item) => item.id !== milestoneId ? item : {
          ...item,
          complete: !item.complete,
          completedAt: !item.complete ? new Date().toISOString() : null
        })
      }), "Milestone status updated.");
    } else if (action === "delete") {
      if (!window.confirm("Delete this milestone from your roadmap?")) return;
      updateGoals((goals) => goals.map((goal) => goal.id !== goalId ? goal : {
        ...goal,
        milestones: normalizeVisionMilestones(goal.milestones).filter((item) => item.id !== milestoneId)
      }), "Milestone removed.");
    }
  }

  function portfolioSnapshot() {
    return {
      schemaVersion: 1,
      title: "2027 — The Year I Level Up",
      mantra: "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
      sharedAt: new Date().toISOString(),
      goals: currentGoals().map((goal) => {
        const starter = store.getStarterGoals().find((item) => item.id === goal.id);
        const safeImage = typeof goal.image === "string" && /^https:\/\//i.test(goal.image) ? goal.image : (starter ? starter.image : "");
        return {
          id: goal.id,
          category: text(goal.category, 48),
          title: text(goal.title, 48),
          affirmation: text(goal.affirmation, 100),
          scene: text(goal.scene, 180),
          action: text(goal.action, 120),
          image: safeImage,
          imageAlt: text(goal.imageAlt, 160),
          complete: goal.complete === true,
          milestones: normalizeVisionMilestones(goal.milestones)
        };
      })
    };
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    const temporary = document.createElement("textarea");
    temporary.value = value;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.appendChild(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    return copied;
  }

  async function sharePortfolio() {
    const confirmed = window.confirm("Create a read-only portfolio link? Anyone with the link can view your goal titles, affirmations, notes, milestones, and completion status. Personal photos uploaded in your browser are not included.");
    if (!confirmed) return;
    const payload = portfolioSnapshot();
    const encoded = encodeURIComponent(JSON.stringify(payload));
    const shareUrl = `${window.location.origin}${window.location.pathname}#portfolio=${encoded}`;
    if (shareUrl.length > 18000) {
      showPlannerToast("This portfolio is too large for a link. Export a JSON backup and share that file instead.");
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({ title: payload.title, text: payload.mantra, url: shareUrl });
        showPlannerToast("Portfolio share sheet opened.");
      } else if (await copyText(shareUrl)) {
        showPlannerToast("Read-only portfolio link copied. Share it with anyone you choose.");
      } else {
        window.prompt("Copy your read-only portfolio link:", shareUrl);
      }
    } catch (error) {
      if (error && error.name === "AbortError") return;
      console.error("Portfolio sharing failed.", error);
      window.prompt("Copy your read-only portfolio link:", shareUrl);
    }
  }

  function loadSharedPortfolio() {
    const prefix = "#portfolio=";
    if (!window.location.hash.startsWith(prefix)) return null;
    try {
      const payload = JSON.parse(decodeURIComponent(window.location.hash.slice(prefix.length)));
      if (!payload || payload.schemaVersion !== 1 || !Array.isArray(payload.goals) || payload.goals.length !== 6) {
        throw new Error("The portfolio link is incomplete or unsupported.");
      }
      const expected = store.getStarterGoals();
      const ids = payload.goals.map((goal) => goal && goal.id);
      if (new Set(ids).size !== 6 || expected.some((goal) => !ids.includes(goal.id))) {
        throw new Error("The portfolio link does not contain the six expected goals.");
      }
      const goals = payload.goals.map((raw) => {
        const starter = expected.find((goal) => goal.id === raw.id);
        const image = typeof raw.image === "string" && /^https:\/\//i.test(raw.image) ? raw.image : starter.image;
        return {
          id: starter.id,
          category: text(raw.category, 48) || starter.category,
          title: text(raw.title, 48) || starter.title,
          affirmation: text(raw.affirmation, 100) || starter.affirmation,
          scene: text(raw.scene, 180) || starter.scene,
          action: text(raw.action, 120) || starter.action,
          image,
          imageAlt: text(raw.imageAlt, 160) || starter.imageAlt,
          complete: raw.complete === true,
          milestones: normalizeVisionMilestones(raw.milestones)
        };
      });
      return { title: text(payload.title, 90) || "2027 — The Year I Level Up", mantra: text(payload.mantra, 120), goals };
    } catch (error) {
      console.warn("Could not open the shared portfolio.", error);
      return null;
    }
  }

  function renderSharedPortfolio(payload) {
    document.body.classList.add("portfolio-mode");
    const main = $("main.page-shell");
    const milestones = payload.goals.flatMap((goal) => goal.milestones.map((item) => ({ ...item, goalTitle: goal.title })));
    const complete = milestones.filter((item) => item.complete).length;
    const goalCards = payload.goals.map((goal, index) => {
      const timeline = [...goal.milestones].sort((a, b) => monthNumber(a.month) - monthNumber(b.month));
      return `<article class="portfolio-goal-card"><div class="portfolio-goal-image"><img src="${escapeHtml(goal.image)}" alt="${escapeHtml(goal.imageAlt)}" loading="lazy" decoding="async"><span>0${index + 1} / 06</span></div><div class="portfolio-goal-copy"><span class="portfolio-category">${escapeHtml(goal.category)}</span><h3>${escapeHtml(goal.title)}</h3><p class="portfolio-affirmation">“${escapeHtml(goal.affirmation)}”</p><p>${escapeHtml(goal.scene)}</p><div class="portfolio-action"><strong>NEXT STEP</strong> · ${escapeHtml(goal.action)}</div><div class="portfolio-timeline"><h4>Milestones · ${timeline.filter((item) => item.complete).length}/${timeline.length}</h4>${timeline.length ? timeline.map((item) => `<div class="portfolio-milestone${item.complete ? " is-done" : ""}"><span>${escapeHtml(monthLabel(item.month))}</span><b>${escapeHtml(item.title)}</b><i>${item.complete ? "DONE" : "PLANNED"}</i>${item.notes ? `<small>${escapeHtml(item.notes)}</small>` : ""}</div>`).join("") : `<p class="portfolio-no-milestones">No monthly milestones have been added yet.</p>`}</div></div></article>`;
    }).join("");
    main.innerHTML = `<section class="portfolio-shared"><div class="portfolio-eyebrow">READ-ONLY PORTFOLIO · 2027</div><h1>THE YEAR I <span>LEVEL UP.</span></h1><p class="portfolio-mantra">${escapeHtml(payload.mantra || "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.")}</p><p class="portfolio-intro">A snapshot of the ambitions, actions, and milestones shaping this year.</p><div class="portfolio-summary"><div><strong>${payload.goals.filter((goal) => goal.complete).length}/6</strong><span>VISION GOALS COMPLETE</span></div><div><strong>${complete}/${milestones.length}</strong><span>MILESTONES COMPLETE</span></div><div><strong>${milestones.length ? Math.round((complete / milestones.length) * 100) : 0}%</strong><span>ROADMAP PROGRESS</span></div></div><div class="portfolio-goal-grid">${goalCards}</div><footer class="portfolio-footer">DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN. <span>SHARED AS A READ-ONLY SNAPSHOT</span></footer></section>`;
  }

  function resetToStarter() {
    const now = new Date().toISOString();
    const resetGoals = store.getStarterGoals().map((goal) => ({
      ...goal,
      complete: false,
      milestones: [{
        id: makeId(),
        month: "2027-01",
        title: STARTER_MILESTONES[goal.id] || `Define the first action for ${goal.title}.`,
        notes: "Suggested starter milestone — edit this to make the plan yours.",
        complete: false,
        createdAt: now,
        completedAt: null
      }]
    }));
    if (!store.updateGoals(resetGoals)) return false;
    try {
      localStorage.setItem(STARTER_SEED_KEY, "true");
    } catch (error) {
      console.warn("Could not update the starter milestone seed flag.", error);
    }
    renderWorkspace();
    return true;
  }

  window.VisionPlannerStore = { resetToStarter };

  function init() {
    const shared = loadSharedPortfolio();
    if (shared) {
      renderSharedPortfolio(shared);
      return;
    }

    window.renderVisionPlannerCardTimelines = renderWorkspace;
    seedInitialMilestones();
    const migrated = currentGoals();
    if (migrated.some((goal, index) => JSON.stringify(goal.milestones) !== JSON.stringify(store.getGoals()[index].milestones || []))) {
      store.updateGoals(migrated);
    }

    $("#milestone-form").addEventListener("submit", addMilestone);
    $("#timeline-filter").addEventListener("change", renderTimeline);
    $("#milestone-timeline").addEventListener("click", handleTimelineAction);
    $("#share-portfolio-button").addEventListener("click", sharePortfolio);
    renderWorkspace();
  }

  init();
})();
