const STORAGE_KEY = "codex-speedrun-studio-state";
const TOTAL_SECONDS = 45 * 60;

const phases = [
  { name: "Plan", start: 0, end: 5 * 60 },
  { name: "Build", start: 5 * 60, end: 30 * 60 },
  { name: "Polish", start: 30 * 60, end: 40 * 60 },
  { name: "Demo", start: 40 * 60, end: TOTAL_SECONDS }
];

const ideas = [
  "A live meetup companion that turns a rough product idea into a Codex-ready build plan, pitch, and demo script.",
  "A founder war-room dashboard that converts customer pain into an MVP scope, launch checklist, and investor pitch.",
  "A local-first personal CRM that prepares smarter follow-up messages after every meetup conversation.",
  "A bug triage command center that turns messy user reports into reproduction steps, fixes, and release notes.",
  "A creator studio that turns one topic into a landing page, short video outline, newsletter, and launch post.",
  "A hackathon judge console that scores demos on impact, clarity, feasibility, and technical polish."
];

const els = {
  ideaInput: document.querySelector("#ideaInput"),
  randomIdeaBtn: document.querySelector("#randomIdeaBtn"),
  generateBtn: document.querySelector("#generateBtn"),
  planOutput: document.querySelector("#planOutput"),
  promptOutput: document.querySelector("#promptOutput"),
  demoOutput: document.querySelector("#demoOutput"),
  pitchOutput: document.querySelector("#pitchOutput"),
  checklistOutput: document.querySelector("#checklistOutput"),
  phaseLabel: document.querySelector("#phaseLabel"),
  timeRemaining: document.querySelector("#timeRemaining"),
  phasePills: [...document.querySelectorAll(".phase")],
  startTimerBtn: document.querySelector("#startTimerBtn"),
  pauseTimerBtn: document.querySelector("#pauseTimerBtn"),
  resetTimerBtn: document.querySelector("#resetTimerBtn"),
  saveBtn: document.querySelector("#saveBtn"),
  loadBtn: document.querySelector("#loadBtn"),
  demoModeBtn: document.querySelector("#demoModeBtn"),
  closeDemoBtn: document.querySelector("#closeDemoBtn"),
  demoOverlay: document.querySelector("#demoOverlay"),
  demoTitle: document.querySelector("#demoTitle"),
  demoSubtitle: document.querySelector("#demoSubtitle"),
  demoPhase: document.querySelector("#demoPhase"),
  demoTimer: document.querySelector("#demoTimer"),
  demoSlide: document.querySelector("#demoSlide"),
  statusLine: document.querySelector("#statusLine")
};

let secondsRemaining = TOTAL_SECONDS;
let timerId = null;
let latestOutput = null;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getIdea() {
  return els.ideaInput.value.trim() || ideas[0];
}

function buildOutputs(idea) {
  const plainIdea = idea.replace(/\s+/g, " ").trim();

  return {
    plan: [
      ["0-5", "Define the winning moment", "Name the user, the painful before-state, and the one screen that proves the product works."],
      ["5-12", "Make the product legible", "Build a first screen that explains the product before you speak: strong title, clear input, obvious primary action."],
      ["12-28", "Ship the core loop", `Implement the smallest credible workflow for: ${plainIdea}. Make every generated output specific, readable, and demo-safe.`],
      ["28-36", "Add confidence features", "Save state, add copy actions, tighten responsive behavior, and make failure states impossible to miss."],
      ["36-42", "Rehearse the judge path", "Run the exact demo twice. Cut extra clicks, improve labels, and check the Surface Pro viewport."],
      ["42-45", "Present the outcome", "Open Demo Mode, lead with the problem, show the generated assets, and close with the impact."]
    ],
    prompt: `Build a polished single-page web app for this idea:\n\n${plainIdea}\n\nConstraints:\n- Use only HTML, CSS, and vanilla JavaScript.\n- Optimize for a strong first demo in 45 minutes.\n- Make the first screen communicate the product immediately.\n- Include realistic content, useful empty states, localStorage persistence, responsive design, and demo-ready polish.\n- Avoid external dependencies.\n\nDeliverables:\n1. index.html with semantic structure.\n2. style.css with a modern dark UI that works well on Surface Pro.\n3. app.js with deterministic generation, save/load, keyboard-friendly controls, and full-screen demo mode.\n\nQuality bar:\n- It should feel like a real product, not a toy.\n- Every button should do something visible.\n- The demo path should be obvious within 10 seconds.`,
    demo: [
      ["Open", `Start with: "${plainIdea}". Say the product is for builders who need to turn momentum into a credible demo fast.`],
      ["Generate", "Click Generate plan. Call out the instant jump from vague idea to plan, prompt, script, pitch, and checklist."],
      ["Operate", "Start the timer. Show the phases as a built-in forcing function for scope control."],
      ["Trust", "Click Save and Load. This proves it behaves like a practical tool, not a mockup."],
      ["Present", "Enter Demo Mode and use the slide as the closing pitch."]
    ],
    pitch: [
      ["Problem", "In a 45-minute build, the biggest risk is not code. It is unclear scope, weak narrative, and a demo that feels unfinished."],
      ["Insight", "Codex makes implementation faster, so the bottleneck moves to deciding what to build and how to prove it in the room."],
      ["Solution", "Codex Speedrun Studio turns one raw idea into a timed execution plan, a high-quality Codex prompt, a demo script, a judge pitch, and a ship checklist."],
      ["Proof", "The output is immediately usable: start the timer, copy the prompt, follow the plan, and present from Demo Mode."],
      ["Why it wins", "It compresses product thinking, build discipline, and storytelling into one local-first tool with no dependencies."]
    ],
    checklist: [
      "The first screen communicates the product before narration.",
      "The core workflow works from a fresh browser session.",
      "Generated content is sharp enough to read live.",
      "Timer, save/load, copy, and demo mode have been tested.",
      "Responsive layout is clean on Surface Pro width.",
      "Demo script has a strong opening, proof moment, and closing pitch.",
      "No external dependencies or network calls are required."
    ]
  };
}

function renderOutputs(outputs) {
  latestOutput = outputs;
  els.planOutput.innerHTML = outputs.plan.map(([time, title, body]) => `
    <div class="timeline-item">
      <span class="time-chip">${time} min</span>
      <span><strong class="item-title">${escapeHtml(title)}</strong>${escapeHtml(body)}</span>
    </div>
  `).join("");

  els.promptOutput.textContent = outputs.prompt;

  els.demoOutput.innerHTML = outputs.demo.map(([step, body]) => `
    <div class="script-step">
      <span class="step-chip">${escapeHtml(step)}</span>
      <span>${escapeHtml(body)}</span>
    </div>
  `).join("");

  els.pitchOutput.innerHTML = outputs.pitch.map(([label, body]) => `
    <div class="pitch-line">
      <span class="step-chip">${escapeHtml(label)}</span>
      <span>${escapeHtml(body)}</span>
    </div>
  `).join("");

  els.checklistOutput.innerHTML = outputs.checklist.map((item) => `
    <div class="check-item">
      <span class="checkmark">&#10003;</span>
      <span>${escapeHtml(item)}</span>
    </div>
  `).join("");

  updateDemoSlide();
}

function renderEmptyState() {
  els.planOutput.innerHTML = `<p class="empty-state">Describe an idea, then generate a focused 45-minute plan.</p>`;
  els.promptOutput.textContent = "Your Codex prompt will appear here.";
  els.demoOutput.innerHTML = `<p class="empty-state">The demo script will appear here.</p>`;
  els.pitchOutput.innerHTML = `<p class="empty-state">The judge-friendly pitch will appear here.</p>`;
  els.checklistOutput.innerHTML = `<p class="empty-state">The ship checklist will appear here.</p>`;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getCurrentPhase() {
  const elapsed = TOTAL_SECONDS - secondsRemaining;
  return phases.find((phase) => elapsed >= phase.start && elapsed < phase.end) || phases[phases.length - 1];
}

function updateTimerView() {
  const phase = getCurrentPhase();
  els.phaseLabel.textContent = phase.name;
  els.timeRemaining.textContent = formatTime(secondsRemaining);
  els.demoPhase.textContent = phase.name;
  els.demoTimer.textContent = formatTime(secondsRemaining);

  els.phasePills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.phase === phase.name);
  });
}

function startTimer() {
  if (timerId) return;
  timerId = window.setInterval(() => {
    secondsRemaining = Math.max(0, secondsRemaining - 1);
    updateTimerView();
    if (secondsRemaining === 0) pauseTimer();
  }, 1000);
  setStatus("Timer running.");
}

function pauseTimer() {
  window.clearInterval(timerId);
  timerId = null;
  setStatus("Timer paused.");
}

function resetTimer() {
  pauseTimer();
  secondsRemaining = TOTAL_SECONDS;
  updateTimerView();
  setStatus("Timer reset to 45:00.");
}

function setStatus(message) {
  els.statusLine.textContent = message;
}

function saveState() {
  const state = {
    idea: els.ideaInput.value,
    secondsRemaining,
    latestOutput
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  setStatus("Saved locally in this browser.");
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    setStatus("No saved speedrun found yet.");
    return;
  }

  try {
    const state = JSON.parse(raw);
    els.ideaInput.value = state.idea || "";
    secondsRemaining = Number.isFinite(state.secondsRemaining) ? state.secondsRemaining : TOTAL_SECONDS;
    if (state.latestOutput) renderOutputs(state.latestOutput);
    updateTimerView();
    setStatus("Loaded saved speedrun.");
  } catch {
    setStatus("Saved data could not be loaded.");
  }
}

function copyOutput(id) {
  const node = document.querySelector(`#${id}`);
  const text = node.innerText || node.textContent || "";
  if (!navigator.clipboard) {
    setStatus("Clipboard unavailable. Select the text manually.");
    return;
  }

  navigator.clipboard.writeText(text.trim()).then(
    () => setStatus("Copied to clipboard."),
    () => setStatus("Copy failed. Select the text manually.")
  );
}

function updateDemoSlide() {
  const idea = getIdea();
  els.demoTitle.textContent = "Codex Speedrun Studio";
  els.demoSubtitle.textContent = `From idea to demo plan: ${idea}`;

  if (!latestOutput) {
    els.demoSlide.innerHTML = "Generate a plan first, then use this full-screen view as the room-facing presentation.";
    return;
  }

  const solution = latestOutput.pitch.find(([label]) => label === "Solution")?.[1] || latestOutput.pitch[0][1];
  const proof = latestOutput.pitch.find(([label]) => label === "Proof")?.[1] || latestOutput.pitch[1][1];
  const why = latestOutput.pitch.find(([label]) => label === "Why it wins")?.[1] || latestOutput.pitch.at(-1)[1];

  els.demoSlide.innerHTML = `
    <span class="demo-big-line">${escapeHtml(solution)}</span>
    <strong>Proof:</strong> ${escapeHtml(proof)}<br>
    <strong>Judge close:</strong> ${escapeHtml(why)}
  `;
}

function openDemoMode() {
  if (!latestOutput) generate();
  updateDemoSlide();
  els.demoOverlay.classList.add("open");
  els.demoOverlay.setAttribute("aria-hidden", "false");
  if (els.demoOverlay.requestFullscreen) {
    els.demoOverlay.requestFullscreen().catch(() => {});
  }
}

function closeDemoMode() {
  els.demoOverlay.classList.remove("open");
  els.demoOverlay.setAttribute("aria-hidden", "true");
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function generate() {
  const outputs = buildOutputs(getIdea());
  renderOutputs(outputs);
  saveState();
  setStatus("Generated a demo-ready speedrun kit.");
}

els.generateBtn.addEventListener("click", generate);
els.randomIdeaBtn.addEventListener("click", () => {
  const current = els.ideaInput.value.trim();
  const candidates = ideas.filter((idea) => idea !== current);
  els.ideaInput.value = candidates[Math.floor(Math.random() * candidates.length)];
  generate();
});

els.startTimerBtn.addEventListener("click", startTimer);
els.pauseTimerBtn.addEventListener("click", pauseTimer);
els.resetTimerBtn.addEventListener("click", resetTimer);
els.saveBtn.addEventListener("click", saveState);
els.loadBtn.addEventListener("click", loadState);
els.demoModeBtn.addEventListener("click", openDemoMode);
els.closeDemoBtn.addEventListener("click", closeDemoMode);

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", () => copyOutput(button.dataset.copy));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && els.demoOverlay.classList.contains("open")) {
    closeDemoMode();
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "enter") {
    generate();
  }
});

renderEmptyState();
loadState();
if (!els.ideaInput.value.trim()) {
  els.ideaInput.value = ideas[0];
  renderOutputs(buildOutputs(ideas[0]));
  setStatus("Starter idea loaded. Press Ctrl+Enter to regenerate.");
}
updateTimerView();
