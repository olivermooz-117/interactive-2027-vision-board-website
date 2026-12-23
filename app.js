
const STORAGE_KEY = "vision-board-2027-v1";

const starterGoals = [
  {
    id: "career",
    category: "CAREER",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A focused developer workspace with a laptop and code on screen",
    imageCaption: "THE OPPORTUNITY",
    title: "AI/ML engineering role",
    affirmation: "I’m ready for the next level.",
    scene: "I’m securing a junior AI/ML engineering role or internship where I can build useful systems, learn from experienced engineers, and contribute real work.",
    action: "Tailor my CV and submit three focused AI/ML or backend engineering applications each week."
  },
  {
    id: "ai-engineering",
    category: "AI / MACHINE LEARNING",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A close-up of a computer display showing programming code",
    imageCaption: "BUILD WHAT’S NEXT",
    title: "Build reliable AI systems",
    affirmation: "I turn ideas into working systems.",
    scene: "I’m shipping end-to-end machine-learning applications with clear evaluation, reproducible experiments, tests, and a deployable demo.",
    action: "Build one end-to-end ML project with evaluation metrics, tests, a demo, and a clear technical write-up."
  },
  {
    id: "portfolio",
    category: "PORTFOLIO",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A laptop and notebook on a clean workspace",
    imageCaption: "PROOF OF WORK",
    title: "Recruiter-ready GitHub portfolio",
    affirmation: "My work speaks clearly.",
    scene: "My GitHub profile shows focused engineering repositories with passing tests, clear setup instructions, reproducible results, and working demos.",
    action: "Polish one public repository each month and make its README, tests, architecture, and demo recruiter-ready."
  },
  {
    id: "financial",
    category: "FINANCIAL GROWTH",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A laptop displaying charts and analytics on a desk",
    imageCaption: "BUILD WITH INTENTION",
    title: "Consistent monthly savings habit",
    affirmation: "I build stability one decision at a time.",
    scene: "I’m tracking my spending, building an emergency buffer, and watching a realistic amount move into savings every payday.",
    action: "Review spending every Sunday and transfer a fixed, affordable amount to savings each payday."
  },
  {
    id: "global",
    category: "TRAVEL & ADVENTURE",
    image: "https://images.unsplash.com/photo-1789523381431-6a3b85ee0e22?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A traveler with a backpack looking toward a mountain lake",
    imageCaption: "EXPLORE NEW HORIZONS",
    title: "Explore new places and cultures",
    affirmation: "I stay curious, open, and ready to explore.",
    scene: "I’m visiting places beyond my usual routine, discovering local food, landscapes, history, and culture, and making meaningful memories along the way.",
    action: "Choose one destination, set a realistic travel budget, and plan the first trip or day experience."
  },
  {
    id: "growth",
    category: "HEALTH & WELLBEING",
    image: "https://images.unsplash.com/photo-1631899477678-9d3c5aeded2d?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A person jogging along a tree-lined park path",
    imageCaption: "MOVE WELL. REST WELL.",
    title: "Stronger, healthier, and well-rested",
    affirmation: "I make my wellbeing part of the plan.",
    scene: "I’m building a realistic routine with regular walks or workouts, enough sleep, balanced meals, and recovery time. I feel stronger and more energized while keeping the routine sustainable.",
    action: "Schedule three movement sessions each week and protect a consistent bedtime."
  }
];


const legacyThemeDefaults = {
  global: {
    category: "GLOBAL OPPORTUNITY",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A diverse team collaborating around a table",
    imageCaption: "THINK BEYOND BORDERS",
    title: "International remote opportunity",
    affirmation: "My skills can travel anywhere.",
    scene: "I’m contributing to an international engineering team, communicating confidently across time zones, and growing a global professional network.",
    action: "Maintain a shortlist of ten suitable international roles and send three tailored applications each week."
  },
  growth: {
    category: "PERSONAL GROWTH",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=78",
    imageAlt: "A wide open landscape at sunrise",
    imageCaption: "STAY IN THE MOMENT",
    title: "Sustainable weekly routine",
    affirmation: "I grow without losing myself.",
    scene: "My week has protected time for focused learning, movement, rest, and relationships, so ambition stays sustainable.",
    action: "Plan three focused learning blocks, regular movement, and genuine rest into every week."
  }
};


function upgradeSavedGoals(saved) {
  const legacyUpgraded = saved.map((savedGoal) => {
    const starter = starterGoals.find(
      (goal) => goal.id === savedGoal.id
    );

    if (!starter) return savedGoal;

    const upgraded = { ...starter, ...savedGoal };
    const oldDefaults = legacyThemeDefaults[savedGoal.id];

    if (oldDefaults) {
      for (const [field, oldValue] of Object.entries(oldDefaults)) {
        if (savedGoal[field] === oldValue) {
          upgraded[field] = starter[field];
        }
      }
    }

    return upgraded;
  });

  const migrationKey = "vision-board-2027-travel-health-migration-v1";

  try {
    if (localStorage.getItem(migrationKey) === "done") {
      return legacyUpgraded;
    }

    const themeUpdates = {
      global: {
        category: "TRAVEL & ADVENTURE",
        image: "https://images.unsplash.com/photo-1789523381431-6a3b85ee0e22?auto=format&fit=crop&w=800&q=78",
        imageAlt: "A traveler with a backpack looking toward a mountain lake",
        imageCaption: "EXPLORE NEW HORIZONS",
        title: "Explore new places and cultures",
        affirmation: "I stay curious, open, and ready to explore.",
        scene: "I’m visiting places beyond my usual routine, discovering local food, landscapes, history, and culture, and making meaningful memories along the way.",
        action: "Choose one destination, set a realistic travel budget, and plan the first trip or day experience."
      },
      growth: {
        category: "HEALTH & WELLBEING",
        image: "https://images.unsplash.com/photo-1631899477678-9d3c5aeded2d?auto=format&fit=crop&w=800&q=78",
        imageAlt: "A person jogging along a tree-lined park path",
        imageCaption: "MOVE WELL. REST WELL.",
        title: "Stronger, healthier, and well-rested",
        affirmation: "I make my wellbeing part of the plan.",
        scene: "I’m building a realistic routine with regular walks or workouts, enough sleep, balanced meals, and recovery time. I feel stronger and more energized while keeping the routine sustainable.",
        action: "Schedule three movement sessions each week and protect a consistent bedtime."
      }
    };

    const oldImageIds = {
      global: [
        "photo-1521737711867-e3b97375f902",
        "photo-1464822759023-fed622ff2c3b"
      ],
      growth: [
        "photo-1500530855697-b586d89ba3ee",
        "photo-1517836357463-d25dfeac3438"
      ]
    };

    const migrated = legacyUpgraded.map((goal) => {
      const update = themeUpdates[goal.id];

      if (!update) return goal;

      const oldPhotos = oldImageIds[goal.id] || [];
      const hasOldStarterPhoto =
        typeof goal.image === "string" &&
        oldPhotos.some((photoId) => goal.image.includes(photoId));

      const migrated = {
        ...goal,
        category: update.category,
        image: hasOldStarterPhoto ? update.image : goal.image,
        imageAlt: hasOldStarterPhoto ? update.imageAlt : goal.imageAlt,
        imageCaption: update.imageCaption
      };

      // Update only the exact previous shared-board wording.
      // Preserve any other custom text written by the owner.
      const previousText = {
        global: {
          title: "International opportunities",
          affirmation: "I make room for experiences that broaden my world.",
          scene: "I’m collaborating with an international engineering team, contributing across time zones, and exploring places I once only saved in a folder.",
          action: "Build a strong professional network and apply beyond my immediate market."
        },
        growth: {
          title: "A life with balance",
          affirmation: "I care for the energy behind every ambition.",
          scene: "I’m living with more energy and intention — making room for movement, rest, learning, and the people who make life meaningful.",
          action: "Protect a simple weekly routine for health, focus, and connection."
        }
      };

      for (const field of ["title", "affirmation", "scene", "action"]) {
        if (goal[field] === previousText[goal.id][field]) {
          migrated[field] = update[field];
        }
      }

      return migrated;
    });

    // Persist the migration before recording it as complete.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    localStorage.setItem(migrationKey, "done");

    return migrated;
  } catch (error) {
    console.warn(
      "Could not persist the Travel and Health theme migration.",
      error
    );

    return legacyUpgraded;
  }
}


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
      const valid = saved.every((goal) =>
        starterGoals.some((starter) => starter.id === goal.id)
      );

      if (valid) return upgradeSavedGoals(saved);
    }
  } catch (error) {
    console.warn(
      "Could not load saved vision board. Using the starter board.",
      error
    );
  }

  return starterGoals.map((goal) => ({ ...goal, complete: false }));
}

function saveGoals() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    return true;
  } catch (error) {
    console.warn("Could not save this board in local storage.", error);
    showToast(
      "Browser storage is full or unavailable. Your last saved board was kept."
    );
    return false;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function renderBoard() {
  grid.innerHTML = goals.map((goal, index) => `
    <article class="vision-card ${goal.complete ? "is-complete" : ""}" data-id="${escapeHTML(goal.id)}" draggable="true">
      <div class="card-image-wrap">
        <img class="card-image" src="${escapeHTML(goal.image)}" alt="${escapeHTML(goal.imageAlt)}" loading="lazy" decoding="async">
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

  if (typeof window.renderVisionPlannerCardTimelines === "function") {
    window.renderVisionPlannerCardTimelines();
  }

  window.dispatchEvent(new Event("visionboard:goals-changed"));

  if (typeof window.refreshVisionReview === "function") {
    window.refreshVisionReview();
  }
}

function updateProgress() {
  const completeCount = goals.filter((goal) => goal.complete).length;
  const percentage = (completeCount / goals.length) * 100;

  document.querySelector("#progress-count").textContent =
    `${completeCount} / ${goals.length}`;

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

  document.querySelector("#progress-caption").textContent =
    captions[completeCount];

  const clearCompletionButton = document.querySelector(
    "#clear-completions-button"
  );

  if (clearCompletionButton) {
    clearCompletionButton.hidden = completeCount === 0;
  }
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

      grid.querySelectorAll(".vision-card").forEach((item) =>
        item.classList.remove("is-dragging", "is-drag-over")
      );
    });

    card.addEventListener("dragover", (event) => {
      event.preventDefault();

      if (card.dataset.id !== draggedId) {
        card.classList.add("is-drag-over");
      }
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("is-drag-over");
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("is-drag-over");

      const sourceId =
        event.dataTransfer.getData("text/plain") || draggedId;

      if (sourceId && sourceId !== card.dataset.id) {
        reorderGoals(sourceId, card.dataset.id);
      }
    });
  });
}

function toggleComplete(id) {
  const previousGoals = goals;

  goals = goals.map((goal) =>
    goal.id === id
      ? { ...goal, complete: !goal.complete }
      : goal
  );

  if (!saveGoals()) {
    goals = previousGoals;
    renderBoard();
    return;
  }

  renderBoard();

  const goal = goals.find((item) => item.id === id);

  showToast(
    goal.complete
      ? "Milestone marked complete. Keep going!"
      : "Milestone moved back to in progress."
  );
}


function clearCompletionMarks() {
  const completedCount = goals.filter(
    (goal) => goal.complete
  ).length;

  if (completedCount === 0) return;

  const confirmed = window.confirm(
    "Mark all completed vision goals as in progress? " +
    "Your goal text, photos, card order, monthly milestones, " +
    "and weekly actions will be kept."
  );

  if (!confirmed) return;

  const previousGoals = goals;

  goals = goals.map((goal) => ({
    ...goal,
    complete: false
  }));

  if (!saveGoals()) {
    goals = previousGoals;
    renderBoard();
    return;
  }

  renderBoard();

  showToast(
    "All vision goals are back in progress. Your milestones and weekly actions were kept."
  );
}

function moveGoal(id, direction) {
  const index = goals.findIndex((goal) => goal.id === id);
  const nextIndex = index + direction;

  if (
    index < 0 ||
    nextIndex < 0 ||
    nextIndex >= goals.length
  ) {
    return;
  }

  const previousGoals = [...goals];

  [goals[index], goals[nextIndex]] = [
    goals[nextIndex],
    goals[index]
  ];

  if (!saveGoals()) {
    goals = previousGoals;
    renderBoard();
    return;
  }

  renderBoard();
}

function reorderGoals(sourceId, targetId) {
  const previousGoals = [...goals];

  const sourceIndex = goals.findIndex(
    (goal) => goal.id === sourceId
  );

  const targetIndex = goals.findIndex(
    (goal) => goal.id === targetId
  );

  if (sourceIndex < 0 || targetIndex < 0) return;

  const [moved] = goals.splice(sourceIndex, 1);
  goals.splice(targetIndex, 0, moved);

  if (!saveGoals()) {
    goals = previousGoals;
    renderBoard();
    return;
  }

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

  const imageInput = document.querySelector("#edit-image");
  const imagePreview = document.querySelector("#edit-image-preview");

  if (imagePreview.dataset.previewUrl) {
    URL.revokeObjectURL(imagePreview.dataset.previewUrl);
  }

  imagePreview.dataset.previewUrl = "";
  imagePreview.dataset.reset = "false";
  imagePreview.src = goal.image;

  imageInput.value = "";

  dialog.showModal();
}

function closeEditor() {
  if (dialog.open) dialog.close();

  const imagePreview = document.querySelector("#edit-image-preview");

  if (imagePreview && imagePreview.dataset.previewUrl) {
    URL.revokeObjectURL(imagePreview.dataset.previewUrl);
    imagePreview.dataset.previewUrl = "";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = document.querySelector("#edit-id").value;
  const currentGoal = goals.find((goal) => goal.id === id);

  if (!currentGoal) return;

  const saveButton = form.querySelector('button[type="submit"]');
  const imageInput = document.querySelector("#edit-image");
  const imagePreview = document.querySelector("#edit-image-preview");

  const selectedFile = imageInput.files && imageInput.files[0];

  let updatedImage = currentGoal.image;
  let updatedImageAlt = currentGoal.imageAlt;

  saveButton.disabled = true;

  try {
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        throw new Error("Please choose a valid image file.");
      }

      if (selectedFile.size > 12 * 1024 * 1024) {
        throw new Error("Please choose an image smaller than 12 MB.");
      }

      updatedImage = await compressImageFile(selectedFile);
      updatedImageAlt = `Custom photo: ${selectedFile.name}`;
    } else if (imagePreview.dataset.reset === "true") {
      const originalGoal = starterGoals.find(
        (goal) => goal.id === id
      );

      if (originalGoal) {
        updatedImage = originalGoal.image;
        updatedImageAlt = originalGoal.imageAlt;
      }
    }

    const previousGoals = goals;

    goals = goals.map((goal) =>
      goal.id === id
        ? {
            ...goal,
            title: document.querySelector("#edit-title").value.trim(),
            scene: document.querySelector("#edit-scene").value.trim(),
            affirmation: document.querySelector("#edit-affirmation").value.trim(),
            action: document.querySelector("#edit-action").value.trim(),
            image: updatedImage,
            imageAlt: updatedImageAlt
          }
        : goal
    );

    if (!saveGoals()) {
      goals = previousGoals;
      renderBoard();
      return;
    }

    renderBoard();
    closeEditor();
    showToast("Your vision has been updated.");
  } catch (error) {
    console.error("Could not save the selected photo.", error);

    showToast(
      error.message ||
      "The photo could not be saved. Try a smaller image."
    );
  } finally {
    saveButton.disabled = false;
  }
});

document.querySelector("#close-dialog").addEventListener(
  "click",
  closeEditor
);

document.querySelector("#cancel-edit").addEventListener(
  "click",
  closeEditor
);


const planningWorkspaceLink = document.querySelector(
  '.workspace-nav a[href="#workspace-tools"]'
);
const planningWorkspace = document.querySelector("#workspace-tools");

if (planningWorkspaceLink && planningWorkspace) {
  planningWorkspaceLink.addEventListener("click", () => {
    // Open before the browser performs its native fragment navigation.
    planningWorkspace.open = true;
  });
}

document.querySelector("#print-button").addEventListener(
  "click",
  () => window.print()
);

document.querySelector("#export-button").addEventListener(
  "click",
  exportBoard
);

document.querySelector("#download-wallpaper-button").addEventListener(
  "click",
  downloadWallpaper
);

document.querySelector("#download-social-board-button").addEventListener(
  "click",
  downloadSocialBoard
);

document.querySelector("#import-button").addEventListener(
  "click",
  () => document.querySelector("#import-file").click()
);

document.querySelector("#import-file").addEventListener(
  "change",
  importBoard
);

document.querySelector("#reset-board-button").addEventListener(
  "click",
  resetBoard
);

document.querySelector("#clear-completions-button").addEventListener(
  "click",
  clearCompletionMarks
);

document.querySelector("#edit-image").addEventListener(
  "change",
  (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file.");
      event.target.value = "";
      return;
    }

    const preview = document.querySelector("#edit-image-preview");

    if (preview.dataset.previewUrl) {
      URL.revokeObjectURL(preview.dataset.previewUrl);
    }

    const previewUrl = URL.createObjectURL(file);

    preview.dataset.previewUrl = previewUrl;
    preview.dataset.reset = "false";
    preview.src = previewUrl;
  }
);

document.querySelector("#reset-image-button").addEventListener(
  "click",
  () => {
    const id = document.querySelector("#edit-id").value;

    const originalGoal = starterGoals.find(
      (goal) => goal.id === id
    );

    const preview = document.querySelector("#edit-image-preview");

    if (!originalGoal || !preview) return;

    if (preview.dataset.previewUrl) {
      URL.revokeObjectURL(preview.dataset.previewUrl);
    }

    preview.dataset.previewUrl = "";
    preview.dataset.reset = "true";
    preview.src = originalGoal.image;

    document.querySelector("#edit-image").value = "";
  }
);

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeEditor();
});

function exportBoard() {
  const payload = {
    schemaVersion: 1,
    title: "2027 — The Year I Level Up",
    mantra: "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
    exportedAt: new Date().toISOString(),
    goals,
    weeklyReview: window.VisionReviewStore
      ? window.VisionReviewStore.exportData()
      : null
  };

  const blob = new Blob(
    [JSON.stringify(payload, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "2027-vision-board.json";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);

  showToast("Your board data has been downloaded.");
}

function normalizeImportedGoals(payload) {
  if (
    !payload ||
    typeof payload !== "object" ||
    !Array.isArray(payload.goals)
  ) {
    throw new Error("This file is not a valid vision board backup.");
  }

  if (
    payload.schemaVersion !== undefined &&
    payload.schemaVersion !== 1
  ) {
    throw new Error("This backup uses an unsupported format version.");
  }

  const expectedIds = starterGoals.map((goal) => goal.id);

  const importedIds = payload.goals.map(
    (goal) => goal && goal.id
  );

  if (
    payload.goals.length !== expectedIds.length ||
    new Set(importedIds).size !== expectedIds.length ||
    expectedIds.some((id) => !importedIds.includes(id))
  ) {
    throw new Error(
      "The backup must contain all six original vision cards exactly once."
    );
  }

  return payload.goals.map((rawGoal) => {
    if (
      !rawGoal ||
      typeof rawGoal !== "object" ||
      Array.isArray(rawGoal)
    ) {
      throw new Error("The backup contains an invalid vision card.");
    }

    const original = starterGoals.find(
      (goal) => goal.id === rawGoal.id
    );

    const safeText = (key, maxLength) => {
      const value = rawGoal[key];

      if (typeof value !== "string" || !value.trim()) {
        return original[key];
      }

      return value.trim().slice(0, maxLength);
    };

    const image =
      typeof rawGoal.image === "string"
        ? rawGoal.image.trim()
        : original.image;

    // Fixed: correctly validate whitespace and unsafe characters.
    const isHttpsImage = /^https:\/\/[^\s"'<>]+$/i.test(image);

    const isEmbeddedImage =
      /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(image);

    if (!isHttpsImage && !isEmbeddedImage) {
      throw new Error(
        `The image for "${original.title}" is not a supported HTTPS or embedded image.`
      );
    }

    if (image.length > 5 * 1024 * 1024) {
      throw new Error(
        `The image for "${original.title}" is too large to import.`
      );
    }

    return {
      ...original,
      category: safeText("category", 48),
      image,
      imageAlt: safeText("imageAlt", 160),
      imageCaption: safeText("imageCaption", 64),
      title: safeText("title", 48),
      affirmation: safeText("affirmation", 100),
      scene: safeText("scene", 180),
      action: safeText("action", 120),
      complete: rawGoal.complete === true,
      milestones:
        typeof window.normalizeVisionMilestones === "function"
          ? window.normalizeVisionMilestones(
              rawGoal.milestones,
              original.id
            )
          : []
    };
  });
}

async function importBoard(event) {
  const input = event.currentTarget;
  const file = input.files && input.files[0];

  if (!file) return;

  try {
    if (file.size > 15 * 1024 * 1024) {
      throw new Error(
        "The backup is larger than 15 MB. Choose a smaller JSON backup."
      );
    }

    const payload = JSON.parse(await file.text());

    const importedGoals = normalizeImportedGoals(payload);

    const importedReview =
      payload.weeklyReview && window.VisionReviewStore
        ? window.VisionReviewStore.normalizeData(payload.weeklyReview)
        : null;

    // Keep a deep copy so rollback cannot be affected by later mutations.
    const previousGoals = JSON.parse(JSON.stringify(goals));

    goals = importedGoals;

    if (!saveGoals()) {
      goals = previousGoals;
      renderBoard();
      return;
    }

    if (importedReview && window.VisionReviewStore) {
      const reviewRestored =
        window.VisionReviewStore.importData(importedReview);

      if (!reviewRestored) {
        // Roll back the goals if weekly-review restoration fails.
        goals = previousGoals;

        const rollbackSaved = saveGoals();

        renderBoard();

        showToast(
          rollbackSaved
            ? "Import cancelled. Your previous board was restored because weekly review data could not be saved."
            : "Import failed and browser storage prevented a complete rollback. Export or check your local backup before continuing."
        );

        return;
      }
    }

    renderBoard();

    showToast(
      importedReview
        ? "Board and weekly review restored."
        : "Backup restored. This older backup had no weekly review data."
    );
  } catch (error) {
    console.error("Could not import vision board backup.", error);

    showToast(
      error.message ||
      "Import failed. Please choose a valid vision board backup."
    );
  } finally {
    input.value = "";
  }
}

function resetBoard() {
  const confirmed = window.confirm(
    "Reset this device’s entire 2027 workspace? This restores the six starter goals and six suggested January milestones, clears every weekly action and reflection, and removes your edits, custom photos, and completion progress. Your cloud snapshot is not changed unless you manually save again. This cannot be undone; export a JSON backup first."
  );
  if (!confirmed) return;

  const previousGoals = JSON.parse(JSON.stringify(goals));
  const review = window.VisionReviewStore;
  const planner = window.VisionPlannerStore;
  if (!review || typeof review.exportData !== "function" || typeof review.reset !== "function" ||
      !planner || typeof planner.resetToStarter !== "function") {
    showToast("Reset is unavailable because the planner or weekly journal has not loaded.");
    return;
  }

  const previousReview = review.exportData();
  // Clear the journal first; if storage refuses, goals are untouched.
  if (!review.reset()) {
    showToast("Reset cancelled: the weekly journal could not be cleared. Your data was kept.");
    return;
  }
  if (!planner.resetToStarter()) {
    review.importData(previousReview);
    window.VisionBoardStore.updateGoals(previousGoals);
    renderBoard();
    showToast("Reset cancelled: the starter board could not be saved. Your previous data was restored.");
    return;
  }

  renderBoard();
  if (typeof window.renderVisionPlannerCardTimelines === "function") window.renderVisionPlannerCardTimelines();
  if (window.VisionCloud && typeof window.VisionCloud.renderCommandCenter === "function") window.VisionCloud.renderCommandCenter();
  showToast("Starter goals and milestones restored. Weekly actions and reflections cleared.");
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));

    reader.onload = () => {
      const image = new Image();

      image.onerror = () =>
        reject(new Error("The selected image could not be opened."));

      image.onload = () => {
        const maxDimension = 1100;

        const scale = Math.min(
          1,
          maxDimension / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
          1,
          Math.round(image.width * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.height * scale)
        );

        const context = canvas.getContext("2d");

        if (!context) {
          reject(
            new Error("Image editing is not available in this browser.")
          );
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

function loadWallpaperImage(source) {
  return new Promise((resolve) => {
    const image = new Image();

    const timeout = setTimeout(() => resolve(null), 9000);

    if (!source.startsWith("data:")) {
      image.crossOrigin = "anonymous";
    }

    image.onload = () => {
      clearTimeout(timeout);
      resolve(image);
    };

    image.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };

    image.src = source;
  });
}

function roundedRectPath(
  context,
  x,
  y,
  width,
  height,
  radius
) {
  const r = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + r, y);

  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(
    x + width,
    y + height,
    x,
    y + height,
    r
  );

  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);

  context.closePath();
}

function drawCoverImage(
  context,
  image,
  x,
  y,
  width,
  height
) {
  const scale = Math.max(
    width / image.width,
    height / image.height
  );

  const sourceWidth = width / scale;
  const sourceHeight = height / scale;

  const sourceX = (image.width - sourceWidth) / 2;
  const sourceY = (image.height - sourceHeight) / 2;

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
}

function wrapWallpaperText(context, value, maxWidth) {
  const words = String(value || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;

    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(
  context,
  value,
  x,
  y,
  maxWidth,
  lineHeight,
  maxLines = 2,
  minFontSize = 11
) {
  const originalFont = context.font;
  const fontMatch = originalFont.match(/(\d+(?:\.\d+)?)px/);
  const originalSize = fontMatch ? Number(fontMatch[1]) : 15;
  let fontSize = originalSize;
  let lines = [];

  // Reduce the font slightly when necessary instead of dropping words.
  while (true) {
    context.font = fontMatch
      ? originalFont.replace(fontMatch[0], `${fontSize}px`)
      : originalFont;

    lines = wrapWallpaperText(context, value, maxWidth);

    if (lines.length <= maxLines || fontSize <= minFontSize) break;
    fontSize -= 1;
  }

  // The editor's text limits and the wallpaper's available space are sized
  // to fit these lines. Never silently discard the remainder of a sentence.
  lines.forEach((line, index) => {
    context.fillText(line, x, y + index * lineHeight);
  });

  context.font = originalFont;
  return lines.length;
}

async function downloadWallpaper() {
  const button = document.querySelector(
    "#download-wallpaper-button"
  );

  button.disabled = true;

  showToast("Preparing your phone wallpaper…");

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = document.createElement("canvas");

    canvas.width = 1080;
    canvas.height = 1920;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Canvas export is not available in this browser."
      );
    }

    const images = await Promise.all(
      goals.map((goal) => loadWallpaperImage(goal.image))
    );

    context.fillStyle = "#111318";
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Keep the top 300 px clear for the phone lock-screen clock and date.
    const glow = context.createRadialGradient(
      870,
      430,
      20,
      870,
      430,
      620
    );

    glow.addColorStop(0, "rgba(75, 120, 220, 0.25)");
    glow.addColorStop(1, "rgba(17, 19, 24, 0)");

    context.fillStyle = glow;
    context.fillRect(0, 280, canvas.width, 620);

    // The year begins below the lock-screen clock safe area.
    context.fillStyle = "#f1d08b";
    context.font = "800 108px Manrope, sans-serif";
    context.fillText("2027", 64, 410);

    context.fillStyle = "#f2f1ec";
    context.font = "700 36px Manrope, sans-serif";
    context.fillText("THE YEAR I LEVEL UP", 68, 468);

    context.fillStyle = "#c0c7d1";
    context.font = "600 20px 'DM Sans', sans-serif";
    context.fillText(
      "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
      68,
      515
    );

    context.strokeStyle = "rgba(236, 239, 246, 0.22)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(64, 550);
    context.lineTo(1016, 550);
    context.stroke();

    const margin = 64;
    const gap = 16;

    const cardWidth =
      (canvas.width - margin * 2 - gap) / 2;

    const cardHeight = 380;
    const imageHeight = 145;
    const startY = 570;

    goals.forEach((goal, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);

      const x = margin + column * (cardWidth + gap);
      const y = startY + row * (cardHeight + gap);

      roundedRectPath(
        context,
        x,
        y,
        cardWidth,
        cardHeight,
        22
      );

      context.save();
      context.clip();

      context.fillStyle = "#1b1f27";
      context.fillRect(x, y, cardWidth, cardHeight);

      const image = images[index];

      if (image) {
        drawCoverImage(
          context,
          image,
          x,
          y,
          cardWidth,
          imageHeight
        );
      } else {
        const fallback = context.createLinearGradient(
          x,
          y,
          x + cardWidth,
          y + imageHeight
        );

        fallback.addColorStop(0, "#26354b");
        fallback.addColorStop(1, "#493b2a");

        context.fillStyle = fallback;
        context.fillRect(
          x,
          y,
          cardWidth,
          imageHeight
        );
      }

      const shade = context.createLinearGradient(
        x,
        y,
        x,
        y + imageHeight
      );

      shade.addColorStop(0, "rgba(6, 9, 14, 0.12)");
      shade.addColorStop(1, "rgba(6, 9, 14, 0.60)");

      context.fillStyle = shade;
      context.fillRect(x, y, cardWidth, imageHeight);

      context.fillStyle = "#f1d08b";
      context.font = "600 14px 'DM Mono', monospace";

      context.fillText(
        String(goal.category || "VISION")
          .toUpperCase()
          .slice(0, 28),
        x + 20,
        y + 34
      );

      context.fillStyle = "#f2f1ec";
      context.font = "700 27px Manrope, sans-serif";

      drawWrappedText(
        context,
        goal.title,
        x + 22,
        y + imageHeight + 34,
        cardWidth - 44,
        26,
        2,
        22
      );

      context.fillStyle = "#f1d08b";
      context.font = "600 15px 'DM Sans', sans-serif";

      drawWrappedText(
        context,
        `“${goal.affirmation}”`,
        x + 22,
        y + imageHeight + 92,
        cardWidth - 44,
        17,
        3,
        12
      );

      context.fillStyle = "#aeb3bd";
      context.font = "500 15px 'DM Sans', sans-serif";

      drawWrappedText(
        context,
        goal.scene,
        x + 22,
        y + imageHeight + 151,
        cardWidth - 44,
        15,
        5,
        11
      );

      context.restore();

      if (goal.complete) {
        context.fillStyle = "#f1d08b";
        context.font = "600 13px 'DM Mono', monospace";

        context.fillText(
          "✓ COMPLETE",
          x + cardWidth - 112,
          y + 34
        );
      }
    });

    context.fillStyle = "#737d8c";
    context.font = "600 14px 'DM Mono', monospace";
    context.textAlign = "center";

    context.fillText(
      "FOCUS OVER NOISE  ·  PROGRESS OVER PERFECTION",
      canvas.width / 2,
      1810
    );

    context.textAlign = "start";

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });

    if (!blob) {
      throw new Error(
        "The browser could not create the wallpaper image."
      );
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "2027-vision-board-wallpaper.png";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1500);

    showToast(
      "Your 1080 × 1920 phone wallpaper is ready."
    );
  } catch (error) {
    console.error(
      "Could not export phone wallpaper.",
      error
    );

    showToast(
      error.message ||
      "Wallpaper export failed. Try again in a moment."
    );
  } finally {
    button.disabled = false;
  }
}


async function downloadSocialBoard() {
  const button = document.querySelector(
    "#download-social-board-button"
  );

  button.disabled = true;
  showToast("Preparing your 4:5 social image…");

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas export is not available in this browser.");
    }

    const images = await Promise.all(
      goals.map((goal) => loadWallpaperImage(goal.image))
    );

    context.fillStyle = "#111318";
    context.fillRect(0, 0, canvas.width, canvas.height);

    const glow = context.createRadialGradient(
      850, 160, 10, 850, 160, 620
    );
    glow.addColorStop(0, "rgba(75, 120, 220, 0.23)");
    glow.addColorStop(1, "rgba(17, 19, 24, 0)");

    context.fillStyle = glow;
    context.fillRect(0, 0, canvas.width, 540);

    context.fillStyle = "#f1d08b";
    context.font = "800 88px Manrope, sans-serif";
    context.fillText("2027", 48, 104);

    context.fillStyle = "#f2f1ec";
    context.font = "700 29px Manrope, sans-serif";
    context.fillText("THE YEAR I LEVEL UP", 53, 151);

    context.fillStyle = "#c0c7d1";
    context.font = "600 15px 'DM Sans', sans-serif";
    context.fillText(
      "DREAM BIG. BUILD CONSISTENTLY. MAKE IT HAPPEN.",
      54,
      190
    );

    context.fillStyle = "#8f99aa";
    context.font = "600 12px 'DM Mono', monospace";
    context.textAlign = "right";
    context.fillText("SIX AREAS. ONE INTENTIONAL YEAR.", 1032, 190);
    context.textAlign = "start";

    context.strokeStyle = "rgba(236, 239, 246, 0.22)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(48, 214);
    context.lineTo(1032, 214);
    context.stroke();

    const margin = 48;
    const gap = 16;
    const cardWidth = (canvas.width - margin * 2 - gap * 2) / 3;
    const cardHeight = 500;
    const imageHeight = 126;
    const startY = 234;

    goals.forEach((goal, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const x = margin + column * (cardWidth + gap);
      const y = startY + row * (cardHeight + gap);

      roundedRectPath(
        context,
        x,
        y,
        cardWidth,
        cardHeight,
        18
      );

      context.save();
      context.clip();

      context.fillStyle = "#1b1f27";
      context.fillRect(x, y, cardWidth, cardHeight);

      const image = images[index];

      if (image) {
        drawCoverImage(
          context,
          image,
          x,
          y,
          cardWidth,
          imageHeight
        );
      } else {
        const fallback = context.createLinearGradient(
          x,
          y,
          x + cardWidth,
          y + imageHeight
        );

        fallback.addColorStop(0, "#26354b");
        fallback.addColorStop(1, "#493b2a");

        context.fillStyle = fallback;
        context.fillRect(x, y, cardWidth, imageHeight);
      }

      const shade = context.createLinearGradient(
        x,
        y,
        x,
        y + imageHeight
      );

      shade.addColorStop(0, "rgba(6, 9, 14, 0.14)");
      shade.addColorStop(1, "rgba(6, 9, 14, 0.66)");

      context.fillStyle = shade;
      context.fillRect(x, y, cardWidth, imageHeight);

      context.fillStyle = "#f1d08b";
      context.font = "600 11px 'DM Mono', monospace";
      context.fillText(
        String(goal.category || "VISION").toUpperCase().slice(0, 25),
        x + 15,
        y + 24
      );

      if (goal.complete) {
        context.fillStyle = "#f1d08b";
        context.font = "600 10px 'DM Mono', monospace";
        context.textAlign = "right";
        context.fillText("COMPLETE", x + cardWidth - 14, y + 24);
        context.textAlign = "start";
      }

      context.fillStyle = "#f2f1ec";
      context.font = "700 22px Manrope, sans-serif";

      drawWrappedText(
        context,
        goal.title,
        x + 16,
        y + 158,
        cardWidth - 32,
        23,
        2,
        18
      );

      context.fillStyle = "#f1d08b";
      context.font = "600 13px 'DM Sans', sans-serif";

      drawWrappedText(
        context,
        "“" + goal.affirmation + "”",
        x + 16,
        y + 214,
        cardWidth - 32,
        16,
        3,
        11
      );

      context.fillStyle = "#c0c7d1";
      context.font = "500 12px 'DM Sans', sans-serif";

      drawWrappedText(
        context,
        goal.scene,
        x + 16,
        y + 274,
        cardWidth - 32,
        15,
        5,
        10
      );

      context.strokeStyle = "rgba(255, 255, 255, 0.12)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x + 16, y + 356);
      context.lineTo(x + cardWidth - 16, y + 356);
      context.stroke();

      context.fillStyle = "#8eb4ff";
      context.font = "600 10px 'DM Mono', monospace";
      context.fillText("ONE NEXT STEP", x + 16, y + 380);

      context.fillStyle = "#c0c7d1";
      context.font = "500 11.5px 'DM Sans', sans-serif";

      drawWrappedText(
        context,
        goal.action,
        x + 16,
        y + 403,
        cardWidth - 32,
        14,
        6,
        9.5
      );

      context.restore();
    });

    context.fillStyle = "#737d8c";
    context.font = "600 12px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText(
      "FOCUS OVER NOISE  ·  PROGRESS OVER PERFECTION",
      canvas.width / 2,
      1310
    );
    context.textAlign = "start";

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });

    if (!blob) {
      throw new Error("The browser could not create the social image.");
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "2027-vision-board-social-4x5.png";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1500);

    showToast("Your 1080 × 1350 social image is ready.");
  } catch (error) {
    console.error("Could not export social image.", error);

    showToast(
      error.message || "Social image export failed. Try again."
    );
  } finally {
    button.disabled = false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(
    () => toast.classList.remove("show"),
    2600
  );
}

window.VisionBoardStore = {
  getGoals() {
    return goals;
  },

  getStarterGoals() {
    return starterGoals;
  },

  updateGoals(updater) {
    const previousGoals = goals;

    try {
      goals =
        typeof updater === "function"
          ? updater(goals)
          : updater;

      if (!Array.isArray(goals) || !saveGoals()) {
        goals = previousGoals;
        return false;
      }

      renderBoard();
      return true;
    } catch (error) {
      goals = previousGoals;

      console.error(
        "Could not update the vision board data.",
        error
      );

      showToast(
        error.message ||
        "The board could not be updated."
      );

      return false;
    }
  },

  refresh() {
    renderBoard();
  }
};

renderBoard();
