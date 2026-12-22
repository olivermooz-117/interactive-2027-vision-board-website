const STORAGE_KEY = "vision-board-2027-v1";

const starterGoals = [
  {
    id: "career",
    category: "CAREER",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A focused developer workspace with a laptop and code on screen",
    imageCaption: "THE OPPORTUNITY",
    title: "Career breakthrough",
    affirmation: "I’m ready for the next level.",
    scene: "I’m opening an offer for a meaningful software engineering, AI, or machine learning role — and getting ready to do work that matters.",
    action: "Keep applying, tailor each application, and prepare for interviews."
  },
  {
    id: "ai-engineering",
    category: "AI / MACHINE LEARNING",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A close-up of a computer display showing programming code",
    imageCaption: "BUILD WHAT’S NEXT",
    title: "Become an AI engineer",
    affirmation: "I turn ideas into working systems.",
    scene: "I’m building, evaluating, and deploying real AI applications — with the engineering fundamentals to make them useful and reliable.",
    action: "Ship one end-to-end AI project and document what I learn."
  },
  {
    id: "portfolio",
    category: "PORTFOLIO",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A laptop and notebook on a clean workspace",
    imageCaption: "PROOF OF WORK",
    title: "A portfolio that stands out",
    affirmation: "My work speaks clearly.",
    scene: "I’m looking at a GitHub profile filled with polished, well-documented projects, deployed demos, and thoughtful technical decisions.",
    action: "Improve one repository each month: tests, docs, demo, and clean code."
  },
  {
    id: "financial",
    category: "FINANCIAL GROWTH",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A laptop displaying charts and analytics on a desk",
    imageCaption: "BUILD WITH INTENTION",
    title: "Financial confidence",
    affirmation: "I build stability one decision at a time.",
    scene: "I’m reviewing consistent professional income, growing savings, and a clear plan for the opportunities I want to create.",
    action: "Track income and expenses, then automate a realistic savings target."
  },
  {
    id: "global",
    category: "GLOBAL OPPORTUNITY",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A diverse team collaborating around a table",
    imageCaption: "THINK BEYOND BORDERS",
    title: "International opportunities",
    affirmation: "My skills can travel anywhere.",
    scene: "I’m collaborating with an international engineering team, contributing across time zones, and exploring places I once only saved in a folder.",
    action: "Build a strong professional network and apply beyond my immediate market."
  },
  {
    id: "growth",
    category: "PERSONAL GROWTH",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A wide open landscape at sunrise",
    imageCaption: "STAY IN THE MOMENT",
    title: "A life with balance",
    affirmation: "I grow without losing myself.",
    scene: "I’m living with more energy and intention — making room for movement, rest, learning, and the people who make life meaningful.",
    action: "Protect a simple weekly routine for health, focus, and connection."
  }
];

const grid = document.querySelector("#vision-grid");
const dialog = document.querySelector("#edit-dialog");
const form = document.querySelector("#edit-form");
const toast = document.querySelector("#toast");
let goals = loadGoals();
let draggedId = null;
let toastTimer;

function loadGoals() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === starterGoals.length) {
      const valid = saved.every((goal) => starterGoals.some((starter) => starter.id === goal.id));
      if (valid) return saved;
    }
  } catch (error) {
    console.warn("Could not load saved vision board. Using the starter board.", error);
  }
  return starterGoals.map((goal) => ({ ...goal, complete: false }));
}

function saveGoals() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.warn("Could not save this board in local storage.", error);
    showToast("Browser storage is unavailable. Download a backup to keep your edits.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function renderBoard() {
  grid.innerHTML = goals.map((goal, index) => `
    <article class="vision-card ${goal.complete ? "is-complete" : ""}" data-id="${escapeHTML(goal.id)}" draggable="true">
      <div class="card-image-wrap">
        <img class="card-image" src="${escapeHTML(goal.image)}" alt="${escapeHTML(goal.imageAlt)}" loading="lazy">
        <div class="card-topline">
          <span class="card-index">0${index + 1} / 06</span>
          <span class="card-category">${escapeHTML(goal.category)}</span>
        </div>
        <span class="card-image-caption">${escapeHTML(goal.imageCaption)}</span>
      </div>
      <div class="card-content">
        <div class="card-title-row"><h3 class="card-title">${escapeHTML(goal.title)}</h3></div>
        <p class="card-affirmation">“${escapeHTML(goal.affirmation)}”</p>
        <p class="card-scene">${escapeHTML(goal.scene)}</p>
        <p class="card-action"><strong>ONE NEXT STEP</strong> — ${escapeHTML(goal.action)}</p>
        <div class="card-footer">
          <div class="card-controls">
            <button class="small-control move-up" type="button" data-action="up" aria-label="Move ${escapeHTML(goal.title)} earlier" ${index === 0 ? "disabled" : ""}>↑</button>
            <button class="small-control move-down" type="button" data-action="down" aria-label="Move ${escapeHTML(goal.title)} later" ${index === goals.length - 1 ? "disabled" : ""}>↓</button>
            <button class="small-control" type="button" data-action="edit">EDIT</button>
          </div>
          <button class="done-button" type="button" data-action="toggle">${goal.complete ? "COMPLETED" : "MARK DONE"}</button>
        </div>
      </div>
    </article>
  `).join("");

  updateProgress();
  bindCardEvents();
}

function updateProgress() {
  const completeCount = goals.filter((goal) => goal.complete).length;
  const percentage = (completeCount / goals.length) * 100;
  document.querySelector("#progress-count").textContent = `${completeCount} / ${goals.length}`;
  document.querySelector("#progress-fill").style.width = `${percentage}%`;
  const captions = [
    "The work starts with one step.",
    "A little progress is still progress.",
    "Keep the momentum going.",
    "Your consistency is adding up.",
    "You’re closer than you think.",
    "A year of intentions, becoming real.",
    "Look what you made happen."
  ];
  document.querySelector("#progress-caption").textContent = captions[completeCount];
}

function bindCardEvents() {
  grid.querySelectorAll(".vision-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      const action = button.dataset.action;
      const id = card.dataset.id;
      if (action === "edit") openEditor(id);
      if (action === "toggle") toggleComplete(id);
      if (action === "up") moveGoal(id, -1);
      if (action === "down") moveGoal(id, 1);
    });

    card.addEventListener("dragstart", (event) => {
      draggedId = card.dataset.id;
      card.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    card.addEventListener("dragend", () => {
      draggedId = null;
      grid.querySelectorAll(".vision-card").forEach((item) => item.classList.remove("is-dragging", "is-drag-over"));
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (card.dataset.id !== draggedId) card.classList.add("is-drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("is-drag-over"));
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("is-drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      if (sourceId && sourceId !== card.dataset.id) reorderGoals(sourceId, card.dataset.id);
    });
  });
}

function toggleComplete(id) {
  goals = goals.map((goal) => goal.id === id ? { ...goal, complete: !goal.complete } : goal);
  saveGoals();
  renderBoard();
  const goal = goals.find((item) => item.id === id);
  showToast(goal.complete ? "Milestone marked complete. Keep going!" : "Milestone moved back to in progress.");
}

function moveGoal(id, direction) {
  const index = goals.findIndex((goal) => goal.id === id);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= goals.length) return;
  [goals[index], goals[nextIndex]] = [goals[nextIndex], goals[index]];
  saveGoals();
  renderBoard();
}

function reorderGoals(sourceId, targetId) {
  const sourceIndex = goals.findIndex((goal) => goal.id === sourceId);
  const targetIndex = goals.findIndex((goal) => goal.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0) return;
  const [moved] = goals.splice(sourceIndex, 1);
  goals.splice(targetIndex, 0, moved);
  saveGoals();
  renderBoard();
  showToast("Your vision board has been rearranged.");
}

function openEditor(id) {
  const goal = goals.find((item) => item.id === id);
  if (!goal) return;
  document.querySelector("#edit-id").value = id;
  document.querySelector("#edit-title").value = goal.title;
  document.querySelector("#edit-scene").value = goal.scene;
  document.querySelector("#edit-affirmation").value = goal.affirmation;
  document.querySelector("#edit-action").value = goal.action;
  dialog.showModal();
}

function closeEditor() {
  if (dialog.open) dialog.close();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#edit-id").value;
  goals = goals.map((goal) => goal.id === id ? {
    ...goal,
    title: document.querySelector("#edit-title").value.trim(),
    scene: document.querySelector("#edit-scene").value.trim(),
    affirmation: document.querySelector("#edit-affirmation").value.trim(),
    action: document.querySelector("#edit-action").value.trim()
  } : goal);
  saveGoals();
  renderBoard();
  closeEditor();
  showToast("Your vision has been updated.");
});

document.querySelector("#close-dialog").addEventListener("click", closeEditor);
document.querySelector("#cancel-edit").addEventListener("click", closeEditor);
document.querySelector("#print-button").addEventListener("click", () => window.print());
document.querySelector("#export-button").addEventListener("click", exportBoard);

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeEditor();
});

function exportBoard() {
  const payload = {
    title: "2027 — The Year I Level Up",
    mantra: "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
    exportedAt: new Date().toISOString(),
    goals
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "2027-vision-board.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Your board data has been downloaded.");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

renderBoard();
