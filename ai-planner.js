/* VISION BOARD V6 — AI prompt handoff and validated milestone import. */
(() => {
  "use strict";

  const store = window.VisionBoardStore;
  const $ = (selector) => document.querySelector(selector);
  const goalSelect = $("#ai-plan-goal");
  const horizonSelect = $("#ai-plan-horizon");
  const focusInput = $("#ai-plan-focus");
  const promptOutput = $("#ai-prompt-output");
  const responseInput = $("#ai-plan-response");
  const status = $("#ai-plan-status");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MAX_PROPOSALS = 24;
  const previewPanel = $("#ai-plan-preview");
  const previewList = $("#ai-plan-preview-list");
  const previewCount = $("#ai-plan-preview-count");
  const previewButton = $("#ai-preview-plan");
  const applyButton = $("#ai-apply-plan");
  let previewProposals = [];
  if (!store || !goalSelect || !promptOutput || !responseInput ||
      !previewPanel || !previewList || !previewButton || !applyButton) return;

  function notify(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `milestone-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function startMonth() {
    const now = new Date();
    const year = Math.min(2027, Math.max(2027, now.getFullYear()));
    const month = now.getFullYear() < 2027 ? 1 : (now.getFullYear() > 2027 ? 12 : now.getMonth() + 1);
    return { year, month };
  }

  function getWindowMonths(count) {
    const start = startMonth();
    return Array.from({ length: count }, (_, offset) => {
      const date = new Date(start.year, start.month - 1 + offset, 1);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    }).filter((key) => key.startsWith("2027-"));
  }

  function buildPrompt() {
    const goals = store.getGoals();
    const selected = goalSelect.value;
    const targetGoals = selected === "all" ? goals : goals.filter((goal) => goal.id === selected);
    if (!targetGoals.length) throw new Error("Choose a valid vision goal.");
    const months = getWindowMonths(Number(horizonSelect.value) || 2);
    if (!months.length) throw new Error("No planning months remain in 2027.");
    const context = targetGoals.map((goal) => ({
      id: goal.id,
      title: goal.title,
      scene: goal.scene,
      nextStep: goal.action,
      existingMilestones: (goal.milestones || []).map((item) => ({ month: item.month, title: item.title, complete: item.complete === true }))
    }));
    const focus = focusInput.value.trim();
    return `You are a practical goal-planning coach. Turn the following 2027 ambitions into realistic, specific monthly milestones. Do not claim that any work has already been completed. Prefer observable outcomes over vague habits. Keep the plan achievable alongside a full-time schedule. Avoid duplicating existing milestones.\n\nPlanning months: ${months.map((key) => `${MONTHS[Number(key.slice(5)) - 1]} (${key})`).join(", ")}\nAdditional focus: ${focus || "Balance progress across the selected goals."}\n\nCurrent goal context (JSON):\n${JSON.stringify(context, null, 2)}\n\nReturn ONLY valid JSON, with no markdown fences or explanation, in exactly this shape:\n{\n  "milestones": [\n    { "goalId": "career", "month": "2027-01", "title": "A measurable outcome", "notes": "Optional short context" }\n  ]\n}\n\nRules: use only these goal IDs: ${targetGoals.map((goal) => goal.id).join(", ")}; use only the planning months listed above; return no more than ${MAX_PROPOSALS} milestones in total; provide 1–3 meaningful milestones per selected goal across the planning window; keep title under 100 characters and notes under 180 characters; do not mark anything complete.`;
  }

  function extractJson(value) {
    const raw = String(value || "").trim();
    if (!raw) throw new Error("Paste ChatGPT’s reply before previewing the plan.");
    const sources = [];
    const fencePattern = /```(?:json)?\s*([\s\S]*?)```/gi;
    let fence;
    while ((fence = fencePattern.exec(raw)) !== null) sources.push(fence[1]);
    sources.push(raw);

    for (const source of sources) {
      let searchFrom = 0;
      while (searchFrom < source.length) {
        const start = source.indexOf("{", searchFrom);
        if (start === -1) break;
        let depth = 0;
        let inString = false;
        let escaped = false;
        for (let index = start; index < source.length; index += 1) {
          const character = source[index];
          if (inString) {
            if (escaped) escaped = false;
            else if (character === "\\") escaped = true;
            else if (character === '"') inString = false;
            continue;
          }
          if (character === '"') inString = true;
          else if (character === "{") depth += 1;
          else if (character === "}") {
            depth -= 1;
            if (depth === 0) {
              const candidate = source.slice(start, index + 1);
              searchFrom = index + 1;
              try {
                const parsed = JSON.parse(candidate);
                if (parsed && typeof parsed === "object" && Array.isArray(parsed.milestones)) return parsed;
              } catch (error) {
                // Ignore unrelated brace-delimited text and keep looking.
              }
              break;
            }
          }
        }
        if (depth > 0) break;
      }
    }
    throw new Error('Could not find a JSON object with a "milestones" array. Paste ChatGPT’s complete reply, including its JSON block.');
  }

  function validateProposals(payload) {
    if (!payload || typeof payload !== "object" || !Array.isArray(payload.milestones)) {
      throw new Error('Expected JSON with a "milestones" array.');
    }
    if (!payload.milestones.length || payload.milestones.length > MAX_PROPOSALS) {
      throw new Error(`Provide between 1 and ${MAX_PROPOSALS} milestones.`);
    }
    const goals = store.getGoals();
    const selectedGoal = goalSelect.value;
    const allowedIds = new Set(goals.map((goal) => goal.id));
    const seen = new Set();
    const allowedMonths = new Set(getWindowMonths(Number(horizonSelect.value) || 2));
    const proposals = payload.milestones.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`Milestone ${index + 1} is invalid.`);
      const goalId = typeof item.goalId === "string" ? item.goalId : "";
      const month = typeof item.month === "string" ? item.month : "";
      const title = typeof item.title === "string" ? item.title.trim().slice(0, 100) : "";
      const notes = typeof item.notes === "string" ? item.notes.trim().slice(0, 180) : "";
      if (!allowedIds.has(goalId) || (selectedGoal !== "all" && goalId !== selectedGoal)) throw new Error(`Milestone ${index + 1} uses an unselected goal.`);
      if (!allowedMonths.has(month)) throw new Error(`Milestone ${index + 1} uses a month outside your selected planning window.`);
      if (!title) throw new Error(`Milestone ${index + 1} needs a title.`);
      const duplicateKey = `${goalId}|${month}|${title.toLowerCase()}`;
      if (seen.has(duplicateKey)) throw new Error(`The response repeats "${title}".`);
      seen.add(duplicateKey);
      return { goalId, month, title, notes };
    });
    return proposals;
  }

  function clearPreview() {
    previewProposals = [];
    previewList.replaceChildren();
    previewPanel.hidden = true;
    applyButton.hidden = true;
    applyButton.disabled = true;
  }

  function updateApplyButton() {
    const selected = previewList.querySelectorAll("input[data-ai-preview-index]:checked").length;
    applyButton.disabled = selected === 0;
    if (previewCount) {
      const count = previewProposals.length;
      previewCount.textContent = `${count} suggestion${count === 1 ? "" : "s"} ready`;
    }
  }

  function previewPlan() {
    try {
      const proposals = validateProposals(extractJson(responseInput.value));
      previewProposals = proposals;
      const goals = store.getGoals();
      previewList.replaceChildren();
      proposals.forEach((proposal, index) => {
        const goal = goals.find((item) => item.id === proposal.goalId);
        const monthLabel = `${MONTHS[Number(proposal.month.slice(5)) - 1]} 2027`;
        const item = document.createElement("li");
        item.className = "ai-plan-preview-item";
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = true;
        checkbox.dataset.aiPreviewIndex = String(index);
        const copy = document.createElement("span");
        copy.className = "ai-plan-preview-copy";
        const title = document.createElement("strong");
        title.textContent = proposal.title;
        const meta = document.createElement("small");
        meta.textContent = `${goal ? goal.title : proposal.goalId} · ${monthLabel}`;
        copy.append(title, meta);
        if (proposal.notes) {
          const notes = document.createElement("em");
          notes.textContent = proposal.notes;
          copy.append(notes);
        }
        label.append(checkbox, copy);
        item.append(label);
        previewList.append(item);
      });
      previewPanel.hidden = false;
      applyButton.hidden = false;
      updateApplyButton();
      notify(`Review the ${proposals.length} suggestions below. Untick anything you do not want, then apply the selected milestones.`);
    } catch (error) {
      clearPreview();
      notify(error.message || "Could not read this reply. Check that it contains a milestones array.", true);
    }
  }

  async function copyPrompt() {
    if (!promptOutput.value.trim()) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(promptOutput.value);
      } else {
        promptOutput.focus();
        promptOutput.select();
        if (!document.execCommand("copy")) throw new Error("Clipboard access was denied.");
      }
      notify("Prompt copied. Paste it into ChatGPT, then bring its JSON response back here.");
    } catch (error) {
      notify(error.message || "Could not copy the prompt. Select the text and copy it manually.", true);
    }
  }

  function applyPlan() {
    try {
      const indexes = Array.from(previewList.querySelectorAll("input[data-ai-preview-index]:checked"))
        .map((input) => Number(input.dataset.aiPreviewIndex));
      const proposals = indexes.map((index) => previewProposals[index]).filter(Boolean);
      if (!proposals.length) {
        notify("Select at least one milestone from the preview before applying.", true);
        return;
      }
      const goals = store.getGoals();
      const now = new Date().toISOString();
      let added = 0;
      let skipped = 0;
      const next = goals.map((goal) => {
        const own = proposals.filter((proposal) => proposal.goalId === goal.id);
        if (!own.length) return goal;
        const existing = Array.isArray(goal.milestones) ? [...goal.milestones] : [];
        for (const proposal of own) {
          const duplicate = existing.some((item) => item.month === proposal.month && item.title.trim().toLowerCase() === proposal.title.toLowerCase());
          if (duplicate) { skipped += 1; continue; }
          if (existing.length >= 60) throw new Error(`${goal.title} has reached its 60-milestone limit.`);
          existing.push({
            id: makeId(), month: proposal.month, title: proposal.title, notes: proposal.notes,
            complete: false, createdAt: now, completedAt: null
          });
          added += 1;
        }
        return { ...goal, milestones: existing };
      });
      if (!added) {
        notify("No new milestones were added. The selected suggestions are already on your roadmap.");
        clearPreview();
        return;
      }
      if (!store.updateGoals(next)) throw new Error("The milestones could not be saved. Check browser storage and try again.");
      clearPreview();
      notify(`Added ${added} milestone${added === 1 ? "" : "s"}${skipped ? `; skipped ${skipped} duplicate${skipped === 1 ? "" : "s"}` : ""}. Your roadmap and analytics have been refreshed.`);
    } catch (error) {
      console.error("Could not apply AI planning response.", error);
      notify(error.message || "Could not apply the selected milestones. Preview the reply again and retry.", true);
    }
  }

  $("#ai-generate-prompt").addEventListener("click", () => {
    try {
      promptOutput.value = buildPrompt();
      $("#ai-copy-prompt").disabled = false;
      notify("Planning brief generated. Review it before copying it to ChatGPT.");
    } catch (error) {
      notify(error.message, true);
    }
  });
  $("#ai-copy-prompt").addEventListener("click", copyPrompt);
  $("#ai-open-chatgpt").addEventListener("click", () => window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer"));
  previewButton.addEventListener("click", previewPlan);
  applyButton.addEventListener("click", applyPlan);
  previewList.addEventListener("change", updateApplyButton);
  responseInput.addEventListener("input", () => {
    clearPreview();
    notify("Reply changed. Preview it again before applying.");
  });
  goalSelect.addEventListener("change", clearPreview);
  horizonSelect.addEventListener("change", clearPreview);
  $("#ai-clear-response").addEventListener("click", () => {
    responseInput.value = "";
    clearPreview();
    notify("AI response cleared.");
  });
})();
