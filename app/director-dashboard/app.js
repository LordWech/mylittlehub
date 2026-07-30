const fixtureUrl = "../../fixtures/director/sample-project-state.json";
const draftKey = "mylittlehub.director.ideaDraft";

const els = {
  fixtureStatus: document.querySelector("#fixture-status"),
  statusDot: document.querySelector(".status-dot"),
  operatorSummary: document.querySelector("#operator-summary"),
  metrics: {
    projects: document.querySelector("#metric-projects"),
    packages: document.querySelector("#metric-packages"),
    blockers: document.querySelector("#metric-blockers"),
    approvals: document.querySelector("#metric-approvals")
  },
  projects: document.querySelector("#project-list"),
  packages: document.querySelector("#package-list"),
  guardrails: document.querySelector("#guardrail-list"),
  evidence: document.querySelector("#evidence-list"),
  decisions: document.querySelector("#decision-list"),
  ideaForm: document.querySelector("#idea-form"),
  ideaProject: document.querySelector("#idea-project"),
  ideaStatus: document.querySelector("#idea-status"),
  planningPreview: document.querySelector("#planning-preview-output"),
  saveDraft: document.querySelector("#save-draft"),
  exportPackage: document.querySelector("#export-package"),
  emptyTemplate: document.querySelector("#empty-state-template")
};

let dashboardState = null;
let currentPlanningPackage = null;

loadDashboard();

async function loadDashboard() {
  try {
    const response = await fetch(fixtureUrl);
    if (!response.ok) {
      throw new Error(`Fixture request failed with ${response.status}`);
    }

    const state = await response.json();
    renderDashboard(state);
  } catch (error) {
    renderError(error);
  }
}

function renderDashboard(state) {
  dashboardState = state;
  els.fixtureStatus.textContent = "Fixture loaded";
  els.statusDot.classList.add("ready");
  els.operatorSummary.textContent = state.projects[0]?.nextSafeAction ?? "No safe action available.";

  els.metrics.projects.textContent = state.projects.length;
  els.metrics.packages.textContent = state.packages.length;
  els.metrics.blockers.textContent = state.blockers.length;
  els.metrics.approvals.textContent = state.exactHeadApprovals.length;

  renderProjects(state.projects);
  renderPackages(state.packages, state);
  renderGuardrails(state);
  renderEvidence(state.evidence);
  renderDecisions(state.decisions);
  setupIdeaLauncher(state);
  applyFocusMode();
}

function renderProjects(projects) {
  renderList(els.projects, projects, (project) => {
    const card = recordCard();
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(project.name)}</h4>
        <span class="pill ${escapeHtml(project.status)}">${escapeHtml(project.status)}</span>
      </header>
      <p>${escapeHtml(project.nextSafeAction)}</p>
      <div class="meta-grid">
        <span>${escapeHtml(project.currentStage)}</span>
        <span>${escapeHtml(shortId(project.multicaProjectId))}</span>
        <span>${escapeHtml(repoName(project.repositoryUrl))}</span>
      </div>
    `;
    return card;
  });
}

function renderPackages(packages, state) {
  renderList(els.packages, packages, (pkg) => {
    const builder = findById(state.agents, pkg.builderAgentId);
    const reviewer = findById(state.agents, pkg.reviewerAgentId);
    const card = recordCard();
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(pkg.title)}</h4>
        <span class="pill ${escapeHtml(pkg.status)}">${escapeHtml(pkg.status)}</span>
      </header>
      <p>${escapeHtml(pkg.acceptanceCriteria[0])}</p>
      <div class="meta-grid">
        <span>Stage ${pkg.stage}</span>
        <span>${escapeHtml(builder?.runtime ?? "no builder")}</span>
        <span>${escapeHtml(reviewer?.runtime ?? "no reviewer")}</span>
      </div>
    `;
    return card;
  });
}

function renderGuardrails(state) {
  const guardrails = [
    ...state.blockers.map((blocker) => ({
      title: blocker.reason,
      status: blocker.severity,
      body: blocker.requiresFounderDecision
        ? "Founder decision required before work can continue."
        : "Workflow can continue without founder decision."
    })),
    ...state.terminalStatusReconciliations.map((reconciliation) => ({
      title: `Terminal status repaired for ${reconciliation.issueId}`,
      status: "done",
      body: reconciliation.reason
    }))
  ];

  renderList(els.guardrails, guardrails, (guardrail) => {
    const card = recordCard();
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(guardrail.title)}</h4>
        <span class="pill ${escapeHtml(guardrail.status)}">${escapeHtml(guardrail.status)}</span>
      </header>
      <p>${escapeHtml(guardrail.body)}</p>
    `;
    return card;
  });
}

function renderEvidence(evidenceItems) {
  renderList(els.evidence, evidenceItems, (evidence) => {
    const card = recordCard();
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(evidence.type.replaceAll("_", " "))}</h4>
        <span class="pill">${escapeHtml(evidence.source.system)}</span>
      </header>
      <p>${escapeHtml(evidence.summary)}</p>
      <div class="meta-grid">
        <span>${escapeHtml(evidence.source.ref)}</span>
        <span>${formatDate(evidence.createdAt)}</span>
      </div>
    `;
    return card;
  });
}

function renderDecisions(decisions) {
  renderList(els.decisions, decisions, (decision) => {
    const card = recordCard();
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(decision.question)}</h4>
        <span class="pill ${decision.selectedOption === "pending" ? "blocked" : "approved"}">${escapeHtml(decision.selectedOption)}</span>
      </header>
      <p>${escapeHtml(decision.effect)}</p>
      <div class="meta-grid">
        <span>${formatDate(decision.madeAt)}</span>
        <span>${escapeHtml(decision.madeBy)}</span>
      </div>
    `;
    return card;
  });
}

function renderList(container, items, renderItem) {
  container.replaceChildren();
  if (!items.length) {
    container.appendChild(els.emptyTemplate.content.cloneNode(true));
    return;
  }
  for (const item of items) {
    container.appendChild(renderItem(item));
  }
}

function renderError(error) {
  els.fixtureStatus.textContent = "Fixture unavailable";
  els.operatorSummary.textContent = "Dashboard data could not be loaded.";
  const errorNode = document.createElement("div");
  errorNode.className = "error-state";
  errorNode.textContent = error.message;

  for (const container of [els.projects, els.packages, els.guardrails, els.evidence, els.decisions]) {
    container.replaceChildren(errorNode.cloneNode(true));
  }
}

function applyFocusMode() {
  const focus = new URLSearchParams(location.search).get("focus");
  if (focus === "ideas") {
    document.body.classList.add("focus-ideas");
  }
}

function setupIdeaLauncher(state) {
  renderProjectOptions(state.projects);
  restoreDraft();
  updatePlanningPreview();

  els.ideaForm.addEventListener("input", updatePlanningPreview);
  els.ideaForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!els.ideaForm.reportValidity()) return;
    currentPlanningPackage = buildPlanningPackage();
    els.ideaStatus.textContent = "Planning package preview prepared. No build work has started.";
    renderPlanningPackage(currentPlanningPackage);
  });

  els.saveDraft.addEventListener("click", () => {
    localStorage.setItem(draftKey, JSON.stringify(readIdeaForm()));
    els.ideaStatus.textContent = "Draft saved locally in this browser.";
  });

  els.exportPackage.addEventListener("click", () => {
    if (!els.ideaForm.reportValidity()) return;
    const pkg = currentPlanningPackage ?? buildPlanningPackage();
    exportJson(pkg, `${slugify(pkg.title)}.planning-package.json`);
    els.ideaStatus.textContent = "Planning package exported as JSON for review or handoff.";
  });
}

function renderProjectOptions(projects) {
  els.ideaProject.replaceChildren();
  for (const project of projects) {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    els.ideaProject.appendChild(option);
  }
}

function restoreDraft() {
  const draft = localStorage.getItem(draftKey);
  if (!draft) return;

  try {
    const parsed = JSON.parse(draft);
    for (const [key, value] of Object.entries(parsed)) {
      const input = els.ideaForm.elements.namedItem(key);
      if (!input) continue;
      if (input.type === "checkbox") input.checked = value === true;
      else if (typeof value === "string") input.value = value;
    }
    els.ideaStatus.textContent = "Local draft restored.";
  } catch {
    localStorage.removeItem(draftKey);
  }
}

function updatePlanningPreview() {
  currentPlanningPackage = buildPlanningPackage();
  renderPlanningPackage(currentPlanningPackage);
}

function buildPlanningPackage() {
  const idea = readIdeaForm();
  const targetProject = findById(dashboardState?.projects ?? [], idea.project);
  const packageId = `planning:${slugify(idea.title)}`;

  return {
    type: "planning_package_preview",
    status: "draft",
    id: packageId,
    title: idea.title,
    targetProjectId: targetProject?.id ?? idea.project,
    targetProjectName: targetProject?.name ?? "Unassigned project",
    scope: [
      "Run Planning Council deliberation.",
      "Research feasibility, user value, constraints, and alternatives.",
      "Produce founder-readable product, design, technical, security, and roadmap documents."
    ],
    outOfScope: [
      "No implementation package may start from this raw idea.",
      "No GitHub branch, pull request, or Multica issue is created by this preview.",
      "No release or deployment action is allowed."
    ],
    agents: [
      "Product Strategy Lead",
      "Research Analyst",
      "Design Lead",
      "Technical Architect",
      "Security Reviewer",
      "Contrarian Reviewer"
    ],
    acceptanceCriteria: [
      "Problem, target users, and success criteria are stated in plain English.",
      "At least two alternatives are considered with explicit tradeoffs.",
      "Risks, security concerns, open questions, and founder decisions are recorded.",
      "Implementation roadmap is split into bounded packages after founder approval."
    ],
    requiredFounderApproval: true,
    idea: {
      problem: idea.problem,
      users: idea.users,
      context: splitLines(idea.context)
    }
  };
}

function readIdeaForm() {
  const formData = new FormData(els.ideaForm);
  return {
    title: normalizeField(formData.get("title"), "Untitled idea"),
    project: normalizeField(formData.get("project"), dashboardState?.projects[0]?.id ?? "project:unassigned"),
    problem: normalizeField(formData.get("problem"), "No problem statement provided."),
    users: normalizeField(formData.get("users"), "Users not specified."),
    context: normalizeField(formData.get("context"), "No context references provided."),
    confirmed: formData.get("confirmed") === "on"
  };
}

function renderPlanningPackage(pkg) {
  els.planningPreview.textContent = JSON.stringify(pkg, null, 2);
}

function exportJson(value, filename) {
  const blob = new Blob([`${JSON.stringify(value, null, 2)}\n`], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function recordCard() {
  const article = document.createElement("article");
  article.className = "record-card";
  return article;
}

function findById(items, id) {
  return items.find((item) => item.id === id);
}

function repoName(url) {
  return url.split("/").slice(-1)[0] || url;
}

function shortId(id) {
  return id.length > 12 ? `${id.slice(0, 8)}...` : id;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function normalizeField(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function splitLines(value) {
  return String(value)
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "untitled-idea";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
