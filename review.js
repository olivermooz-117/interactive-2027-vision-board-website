/* VISION BOARD V5 — weekly execution log and reflection journal. */
(() => {
  "use strict";

  const KEY = "vision-board-weekly-review-v1";
  const MAX_TASKS = 300;
  const GOAL_IDS = ["career", "ai-engineering", "portfolio", "financial", "global", "growth"];
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);

  if (document.body.classList.contains("portfolio-mode") || !$("#weekly-review")) return;

  function localDateString(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function parseLocalDate(value) {
    if (!/^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value || "")) return null;
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) || localDateString(date) !== value ? null : date;
  }

  function clampReviewDate(date) {
    const min = new Date("2027-01-01T12:00:00");
    const max = new Date("2027-12-31T12:00:00");
    if (date < min) return min;
    if (date > max) return max;
    return date;
  }

  function initialDate() {
    const now = new Date();
    if (now.getFullYear() < 2027) return new Date("2027-01-04T12:00:00");
    if (now.getFullYear() > 2027) return new Date("2027-12-27T12:00:00");
    return clampReviewDate(new Date(`${localDateString(now)}T12:00:00`));
  }

  function shiftDate(date, amount) {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }

  function mondayOf(date) {
    const monday = new Date(date);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return monday;
  }

  function weekKey(date) {
    return localDateString(mondayOf(date));
  }

  function formatRange(start) {
    const end = shiftDate(start, 6);
    const options = { month: "short", day: "numeric" };
    const left = start.toLocaleDateString(undefined, options);
    const right = end.toLocaleDateString(undefined, { ...options, year: "numeric" });
    return `${left} – ${right}`;
  }

  function emptyState() {
    return { tasks: [], reflections: {} };
  }

  function normalizeData(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error("Weekly review backup is not a valid object.");
    }
    if (raw.schemaVersion !== undefined && raw.schemaVersion !== 1) {
      throw new Error("Weekly review backup uses an unsupported version.");
    }
    if (!Array.isArray(raw.tasks) || raw.tasks.length > MAX_TASKS) {
      throw new Error(`Weekly review backup must contain no more than ${MAX_TASKS} actions.`);
    }

    const seen = new Set();
    const tasks = raw.tasks.map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("Weekly review backup contains an invalid action.");
      }
      const id = typeof item.id === "string" ? item.id.trim().slice(0, 90) : "";
      const date = typeof item.date === "string" ? item.date : "";
      const goalId = typeof item.goalId === "string" ? item.goalId : "";
      const title = typeof item.title === "string" ? item.title.trim().slice(0, 100) : "";
      if (!id || seen.has(id) || !parseLocalDate(date) || !GOAL_IDS.includes(goalId) || !title) {
        throw new Error("Weekly review backup contains an action with an invalid ID, date, goal, or title.");
      }
      seen.add(id);
      return {
        id,
        date,
        goalId,
        title,
        note: typeof item.note === "string" ? item.note.trim().slice(0, 180) : "",
        complete: item.complete === true,
        completedAt: item.complete === true && typeof item.completedAt === "string" ? item.completedAt.slice(0, 40) : null,
        createdAt: typeof item.createdAt === "string" ? item.createdAt.slice(0, 40) : new Date().toISOString()
      };
    });

    const reflections = {};
    if (raw.reflections && typeof raw.reflections === "object" && !Array.isArray(raw.reflections)) {
      Object.entries(raw.reflections).slice(0, 60).forEach(([key, value]) => {
        if (!/^202[67]-\d{2}-\d{2}$/.test(key) || !value || typeof value !== "object" || Array.isArray(value)) return;
        reflections[key] = {
          win: typeof value.win === "string" ? value.win.trim().slice(0, 500) : "",
          blocker: typeof value.blocker === "string" ? value.blocker.trim().slice(0, 500) : "",
          next: typeof value.next === "string" ? value.next.trim().slice(0, 500) : ""
        };
      });
    }
    return { schemaVersion: 1, tasks, reflections };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(KEY);
      return saved ? normalizeData(JSON.parse(saved)) : emptyState();
    } catch (error) {
      console.warn("Could not load weekly review data. Starting with an empty journal.", error);
      return emptyState();
    }
  }

  let state = loadState();
  let selectedDate = initialDate();

  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      window.dispatchEvent(new Event("visionboard:review-changed"));
      return true;
    } catch (error) {
      console.warn("Could not save weekly review data.", error);
      notify("Browser storage is full or unavailable. Your previous journal was kept.");
      return false;
    }
  }

  function notify(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function currentWeekTasks() {
    const start = mondayOf(selectedDate);
    const end = shiftDate(start, 6);
    const startKey = localDateString(start);
    const endKey = localDateString(end);
    return state.tasks.filter((task) => task.date >= startKey && task.date <= endKey)
      .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  }

  function renderGoalOptions() {
    const select = $("#review-task-goal");
    if (!select) return;
    const previous = select.value;
    const goals = window.VisionBoardStore ? window.VisionBoardStore.getGoals() : [];
    select.innerHTML = goals.map((goal) => `<option value="${escapeHTML(goal.id)}">${escapeHTML(goal.title)}</option>`).join("");
    if (goals.some((goal) => goal.id === previous)) select.value = previous;
  }

  function renderWeekStrip(tasks) {
    const container = $("#review-week-strip");
    const start = mondayOf(selectedDate);
    const dayLabels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const completedByDate = new Map();
    tasks.filter((task) => task.complete).forEach((task) => completedByDate.set(task.date, (completedByDate.get(task.date) || 0) + 1));
    const max = Math.max(1, ...completedByDate.values());
    container.innerHTML = dayLabels.map((label, index) => {
      const date = localDateString(shiftDate(start, index));
      const count = completedByDate.get(date) || 0;
      const height = count ? Math.max(9, Math.round((count / max) * 55)) : 4;
      return `<div class="review-day"><span class="review-day-label">${label}</span><div class="review-day-bar-wrap"><span class="review-day-bar" style="height:${height}px" title="${count} completed action${count === 1 ? "" : "s"}"></span></div><span class="review-day-count">${count}</span></div>`;
    }).join("");
  }

  function renderTasks(tasks) {
    const container = $("#review-task-list");
    const goals = window.VisionBoardStore ? window.VisionBoardStore.getGoals() : [];
    if (!tasks.length) {
      container.innerHTML = '<div class="review-empty">No actions planned for this week yet. Add one small, specific step above.</div>';
      return;
    }
    container.innerHTML = tasks.map((task) => {
      const goal = goals.find((item) => item.id === task.goalId);
      const date = parseLocalDate(task.date);
      const dateLabel = date ? date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : task.date;
      return `<article class="review-task-item${task.complete ? " is-complete" : ""}" data-task-id="${escapeHTML(task.id)}">
        <input class="review-task-check" type="checkbox" data-review-action="toggle" aria-label="Mark ${escapeHTML(task.title)} complete" ${task.complete ? "checked" : ""}>
        <div class="review-task-copy"><span class="review-task-meta">${escapeHTML(dateLabel)} · ${escapeHTML(goal ? goal.title : "VISION GOAL")}</span><strong>${escapeHTML(task.title)}</strong>${task.note ? `<p>${escapeHTML(task.note)}</p>` : ""}</div>
        <button class="review-task-delete" type="button" data-review-action="delete">DELETE</button>
      </article>`;
    }).join("");
  }

  function renderReflection() {
    const reflection = state.reflections[weekKey(selectedDate)] || { win: "", blocker: "", next: "" };
    $("#review-win").value = reflection.win;
    $("#review-blocker").value = reflection.blocker;
    $("#review-next").value = reflection.next;
  }

  function render() {
    const start = mondayOf(selectedDate);
    const tasks = currentWeekTasks();
    const completed = tasks.filter((task) => task.complete);
    const rate = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
    const activeDays = new Set(completed.map((task) => task.date)).size;
    $("#review-week-label").textContent = formatRange(start);
    $("#review-week-anchor").value = localDateString(selectedDate);
    $("#review-task-date").value = localDateString(selectedDate);
    $("#review-task-total").textContent = String(tasks.length);
    $("#review-task-done").textContent = String(completed.length);
    $("#review-task-rate").textContent = `${rate}%`;
    $("#review-active-days").textContent = `${activeDays}/7`;
    $("#review-task-count").textContent = `${tasks.length} action${tasks.length === 1 ? "" : "s"}`;
    renderWeekStrip(tasks);
    renderTasks(tasks);
    renderReflection();
    renderGoalOptions();
  }

  function shiftWeek(direction) {
    selectedDate = clampReviewDate(shiftDate(selectedDate, direction * 7));
    render();
  }

  function addTask(event) {
    event.preventDefault();
    const date = $("#review-task-date").value;
    const goalId = $("#review-task-goal").value;
    const title = $("#review-task-title").value.trim().slice(0, 100);
    const note = $("#review-task-note").value.trim().slice(0, 180);
    if (!parseLocalDate(date)) {
      notify("Choose a date in 2027.");
      return;
    }
    if (!GOAL_IDS.includes(goalId) || !(window.VisionBoardStore.getGoals() || []).some((goal) => goal.id === goalId)) {
      notify("Choose one of your six vision goals.");
      return;
    }
    if (!title) {
      notify("Give the action a clear name.");
      $("#review-task-title").focus();
      return;
    }
    if (state.tasks.length >= MAX_TASKS) {
      notify(`You have reached the ${MAX_TASKS}-action limit. Remove old actions to continue.`);
      return;
    }

    const previous = state;
    state = {
      ...state,
      tasks: [...state.tasks, {
        id: window.crypto && typeof window.crypto.randomUUID === "function" ? window.crypto.randomUUID() : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        date,
        goalId,
        title,
        note,
        complete: false,
        completedAt: null,
        createdAt: new Date().toISOString()
      }]
    };
    if (!saveState()) {
      state = previous;
      return;
    }
    $("#review-task-title").value = "";
    $("#review-task-note").value = "";
    render();
    notify("Action added to your weekly plan.");
  }

  function handleTaskAction(event) {
    const control = event.target.closest("[data-review-action]");
    if (!control) return;
    const row = control.closest("[data-task-id]");
    if (!row) return;
    const taskId = row.dataset.taskId;
    const action = control.dataset.reviewAction;
    if (action === "toggle" && event.type !== "change") return;
    if (action === "delete" && event.type !== "click") return;
    if (action === "delete" && !window.confirm("Delete this action from your weekly plan?")) return;

    const previous = state;
    if (action === "toggle") {
      state = { ...state, tasks: state.tasks.map((task) => task.id === taskId ? {
        ...task,
        complete: control.checked,
        completedAt: control.checked ? new Date().toISOString() : null
      } : task) };
    } else if (action === "delete") {
      state = { ...state, tasks: state.tasks.filter((task) => task.id !== taskId) };
    } else return;

    if (!saveState()) {
      state = previous;
      render();
      return;
    }
    render();
    notify(action === "toggle" ? "Weekly action updated." : "Weekly action removed.");
  }

  function saveReflection(event) {
    event.preventDefault();
    const key = weekKey(selectedDate);
    const previous = state;
    state = {
      ...state,
      reflections: {
        ...state.reflections,
        [key]: {
          win: $("#review-win").value.trim().slice(0, 500),
          blocker: $("#review-blocker").value.trim().slice(0, 500),
          next: $("#review-next").value.trim().slice(0, 500)
        }
      }
    };
    if (!saveState()) {
      state = previous;
      renderReflection();
      return;
    }
    notify("Your weekly reflection has been saved privately in this browser.");
  }

  function exportData() {
    return JSON.parse(JSON.stringify({ schemaVersion: 1, tasks: state.tasks, reflections: state.reflections }));
  }

  function importData(raw) {
    const previous = state;
    try {
      state = normalizeData(raw);
      if (!saveState()) {
        state = previous;
        return false;
      }
      render();
      return true;
    } catch (error) {
      state = previous;
      console.error("Could not import weekly review data.", error);
      return false;
    }
  }

  function reset() {
    const previous = state;
    state = emptyState();
    if (!saveState()) {
      state = previous;
      render();
      return false;
    }
    render();
    return true;
  }

  function init() {
    const anchor = $("#review-week-anchor");
    anchor.addEventListener("change", () => {
      const selected = parseLocalDate(anchor.value);
      if (!selected) {
        notify("Choose a date in 2027.");
        render();
        return;
      }
      selectedDate = selected;
      render();
    });
    $("#review-prev-week").addEventListener("click", () => shiftWeek(-1));
    $("#review-next-week").addEventListener("click", () => shiftWeek(1));
    $("#review-task-form").addEventListener("submit", addTask);
    $("#review-task-list").addEventListener("click", handleTaskAction);
    $("#review-task-list").addEventListener("change", handleTaskAction);
    $("#review-reflection-form").addEventListener("submit", saveReflection);
    render();
  }

  window.VisionReviewStore = { exportData, normalizeData, importData, reset, refresh: render };
  window.refreshVisionReview = render;
  init();
})();
