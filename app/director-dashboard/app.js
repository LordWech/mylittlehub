const liveStateUrl = "/api/director-state";
const fixtureUrl = "../../fixtures/director/sample-project-state.json";
const draftKey = "mylittlehub.director.ideaDraft";
const operatorThreadKey = "mylittlehub.director.operatorThread";
const operatorDecisionKey = "mylittlehub.director.operatorDecisions";

const els = {
  fixtureStatus: document.querySelector("#fixture-status"),
  statusDot: document.querySelector(".status-dot"),
  operatorSummary: document.querySelector("#operator-summary"),
  briefStatus: document.querySelector("#brief-status"),
  briefAction: document.querySelector("#brief-action"),
  briefRisk: document.querySelector("#brief-risk"),
  metrics: {
    projects: document.querySelector("#metric-projects"),
    packages: document.querySelector("#metric-packages"),
    blockers: document.querySelector("#metric-blockers"),
    approvals: document.querySelector("#metric-approvals")
  },
  projects: document.querySelector("#project-list"),
  packages: document.querySelector("#package-list"),
  guardrails: document.querySelector("#guardrail-list"),
  guardrailGate: document.querySelector("#guardrail-gate"),
  guardrailSummary: document.querySelector("#guardrail-summary"),
  evidence: document.querySelector("#evidence-list"),
  evidenceCount: document.querySelector("#evidence-count"),
  evidenceProjectFilter: document.querySelector("#evidence-project-filter"),
  evidencePackageFilter: document.querySelector("#evidence-package-filter"),
  evidenceTypeFilter: document.querySelector("#evidence-type-filter"),
  evidenceInspector: document.querySelector("#evidence-inspector"),
  decisions: document.querySelector("#decision-list"),
  decisionStatusFilter: document.querySelector("#decision-status-filter"),
  ideaForm: document.querySelector("#idea-form"),
  ideaProject: document.querySelector("#idea-project"),
  ideaStatus: document.querySelector("#idea-status"),
  planningPreview: document.querySelector("#planning-preview-output"),
  saveDraft: document.querySelector("#save-draft"),
  exportPackage: document.querySelector("#export-package"),
  operatorForm: document.querySelector("#operator-form"),
  operatorInput: document.querySelector("#operator-input"),
  operatorStatus: document.querySelector("#operator-status"),
  operatorThread: document.querySelector("#operator-thread"),
  clearOperatorThread: document.querySelector("#clear-operator-thread"),
  exportOperatorThread: document.querySelector("#export-operator-thread"),
  emptyTemplate: document.querySelector("#empty-state-template")
};

const validPages = new Set(["today", "operator", "work", "guardrails", "ideas", "evidence", "decisions"]);
let dashboardState = null;
let currentPlanningPackage = null;
let operatorThread = [];
let operatorDecisions = [];
let allEvidence = [];
let allDecisions = [];
let selectedEvidenceId = null;

loadDashboard();

async function loadDashboard() {
  try {
    const { state, source } = await loadDirectorState();
    renderDashboard(state, source);
  } catch (error) {
    renderError(error);
  }
}

async function loadDirectorState() {
  try {
    const liveRequested = new URLSearchParams(location.search).get("live") === "1";
    const response = await fetch(liveRequested ? `${liveStateUrl}?live=1` : liveStateUrl);
    if (!response.ok) {
      throw new Error(`Director state request failed with ${response.status}`);
    }
    return {
      state: await response.json(),
      source: response.headers.get("x-director-state-source") || "local"
    };
  } catch {
    const response = await fetch(fixtureUrl);
    if (!response.ok) {
      throw new Error(`Fixture request failed with ${response.status}`);
    }
    return {
      state: await response.json(),
      source: "fixture"
    };
  }
}

function renderDashboard(state, source = "fixture") {
  dashboardState = state;
  els.fixtureStatus.textContent = stateSourceLabel(source);
  els.statusDot.classList.add("ready");
  els.operatorSummary.textContent = state.projects[0]?.nextSafeAction ?? "No safe action available.";

  els.metrics.projects.textContent = state.projects.length;
  els.metrics.packages.textContent = state.packages.length;
  els.metrics.blockers.textContent = state.blockers.length;
  els.metrics.approvals.textContent = state.exactHeadApprovals.length;

  renderProjects(state.projects);
  renderPackages(state.packages, state);
  allEvidence = [...state.evidence, ...buildScreenshotEvidence(state.projects[0], state.packages[0])];
  allDecisions = [...state.decisions];
  renderBrief(state);
  setupEvidenceGallery(state.projects, state.packages);
  setupDecisionRegister();
  renderGuardrails(state);
  renderEvidence(allEvidence);
  renderDecisions(allDecisions);
  setupOperatorLane(state);
  setupIdeaLauncher(state);
  setupPageNavigation();
  applyFocusMode();
}

function renderBrief(state) {
  const project = state.projects[0];
  const activePackage = state.packages.find((pkg) => !["done", "release"].includes(pkg.status)) ?? state.packages[0];
  const warnings = buildGuardrailWarnings(state);
  const hardStops = warnings.filter((warning) => warning.blocksAutopilot);

  els.briefStatus.textContent = activePackage
    ? `${activePackage.title} is ${plainStatus(activePackage.status)}`
    : project?.currentStage ?? "No active work package";
  els.briefAction.textContent = project?.nextSafeAction ?? "Ask Codex for the next safe action.";
  els.briefRisk.textContent = hardStops.length
    ? `${hardStops.length} hard stop ${hardStops.length === 1 ? "needs" : "need"} attention`
    : "No hard stops right now";
}

function plainStatus(status) {
  return String(status || "tracked").replaceAll("_", " ");
}

function stateSourceLabel(source) {
  if (source === "live-readonly") return "Live read-only";
  if (source === "fixture-fallback") return "Fixture fallback";
  return "Fixture loaded";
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
  const guardrails = buildGuardrailWarnings(state);
  const hardStops = guardrails.filter((guardrail) => guardrail.blocksAutopilot);

  els.guardrailGate.textContent = hardStops.length ? "Autopilot blocked" : "Autopilot clear";
  els.guardrailGate.className = `pill ${hardStops.length ? "blocked" : "approved"}`;
  els.guardrailSummary.textContent = hardStops.length
    ? `${hardStops.length} hard stop ${hardStops.length === 1 ? "gate" : "gates"} must be resolved before autonomous advance.`
    : "No hard stop gates detected. Continue with normal review discipline.";

  renderList(els.guardrails, guardrails, (guardrail) => {
    const card = recordCard();
    card.classList.add("guardrail-card");
    card.innerHTML = `
      <header>
        <h4>${escapeHtml(guardrail.title)}</h4>
        <span class="pill ${escapeHtml(guardrail.severity)}">${escapeHtml(guardrail.severity)}</span>
      </header>
      <p>${escapeHtml(guardrail.body)}</p>
      <div class="guardrail-fix">
        <strong>${guardrail.blocksAutopilot ? "Blocks autopilot" : "Monitor"}</strong>
        <span>${escapeHtml(guardrail.recommendedFix)}</span>
      </div>
    `;
    return card;
  });
}

function buildGuardrailWarnings(state) {
  const warnings = [];
  for (const pkg of state.packages) {
    const builder = findById(state.agents, pkg.builderAgentId);
    const reviewer = findById(state.agents, pkg.reviewerAgentId);
    const release = findById(state.agents, pkg.releaseAgentId);
    const packageEvidence = allEvidence.filter((item) => item.packageId === pkg.id);
    const approval = state.exactHeadApprovals.find((item) => item.packageId === pkg.id);

    if (builder?.runtime && reviewer?.runtime && builder.runtime === reviewer.runtime) {
      warnings.push({
        title: `${pkg.title}: same-runtime review`,
        severity: "critical",
        body: `${builder.runtime} is assigned to build and review this package.`,
        recommendedFix: "Assign review to an independent runtime before continuing.",
        blocksAutopilot: true
      });
    }

    if (release?.runtime && release.runtime === builder?.runtime && !approval) {
      warnings.push({
        title: `${pkg.title}: release needs independent approval`,
        severity: "high",
        body: `${release.runtime} release cannot proceed without exact-head approval evidence.`,
        recommendedFix: "Attach current exact-head approval from the independent reviewer.",
        blocksAutopilot: true
      });
    }

    if (!pkg.pullRequestUrl) {
      warnings.push({
        title: `${pkg.title}: missing pull request`,
        severity: "medium",
        body: "The package has no pull request URL recorded.",
        recommendedFix: "Create or link the PR before release review.",
        blocksAutopilot: false
      });
    }

    if (!packageEvidence.some((item) => item.type === "ci_check")) {
      warnings.push({
        title: `${pkg.title}: missing CI evidence`,
        severity: "high",
        body: "No CI check evidence is attached to the package.",
        recommendedFix: "Run CI or attach check-run evidence before release.",
        blocksAutopilot: true
      });
    }

    if (!packageEvidence.some((item) => item.type === "screenshot")) {
      warnings.push({
        title: `${pkg.title}: missing screenshot evidence`,
        severity: "medium",
        body: "No screenshot evidence is attached to the package.",
        recommendedFix: "Run `npm run capture:director` or attach product screenshots.",
        blocksAutopilot: false
      });
    }
  }

  for (const blocker of state.blockers) {
    warnings.push({
      title: blocker.reason,
      severity: blocker.severity,
      body: blocker.requiresFounderDecision
        ? "Founder decision is still required before work can continue."
        : "Recorded blocker does not require founder decision.",
      recommendedFix: blocker.requiresFounderDecision
        ? "Resolve the founder decision in the Decision Register."
        : "Review blocker status and update the package record.",
      blocksAutopilot: blocker.requiresFounderDecision
    });
  }

  for (const reconciliation of state.terminalStatusReconciliations) {
    warnings.push({
      title: `Terminal status repaired for ${reconciliation.issueId}`,
      severity: "done",
      body: reconciliation.reason,
      recommendedFix: "No action needed unless the issue regresses.",
      blocksAutopilot: false
    });
  }

  return warnings;
}

function renderEvidence(evidenceItems) {
  const filtered = filterEvidence(evidenceItems);
  els.evidenceCount.textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;

  renderList(els.evidence, filtered, (evidence) => {
    const card = recordCard();
    card.classList.add("evidence-card");
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.dataset.evidenceId = evidence.id;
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
    card.addEventListener("click", () => {
      selectedEvidenceId = evidence.id;
      renderEvidenceInspector(evidence);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectedEvidenceId = evidence.id;
      renderEvidenceInspector(evidence);
    });
    return card;
  });

  if (!filtered.some((item) => item.id === selectedEvidenceId)) {
    selectedEvidenceId = filtered.find((item) => item.type === "screenshot")?.id ?? filtered[0]?.id ?? null;
  }
  const selected = filtered.find((item) => item.id === selectedEvidenceId);
  if (selected) renderEvidenceInspector(selected);
  else renderEmptyInspector();
}

function renderDecisions(decisions) {
  const filtered = filterDecisions(decisions);
  renderList(els.decisions, filtered, (decision) => {
    const card = recordCard();
    card.classList.add("decision-row");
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

function setupEvidenceGallery(projects, packages) {
  renderFilterOptions(
    els.evidenceProjectFilter,
    [{ value: "all", label: "All projects" }, ...projects.map((project) => ({ value: project.id, label: project.name }))]
  );
  renderFilterOptions(
    els.evidencePackageFilter,
    [{ value: "all", label: "All packages" }, ...packages.map((pkg) => ({ value: pkg.id, label: pkg.title }))]
  );
  renderFilterOptions(
    els.evidenceTypeFilter,
    [
      { value: "all", label: "All evidence" },
      ...uniqueValues(allEvidence.map((item) => item.type)).map((type) => ({
        value: type,
        label: type.replaceAll("_", " ")
      }))
    ]
  );

  els.evidenceProjectFilter.addEventListener("change", () => renderEvidence(allEvidence));
  els.evidencePackageFilter.addEventListener("change", () => renderEvidence(allEvidence));
  els.evidenceTypeFilter.addEventListener("change", () => renderEvidence(allEvidence));
}

function setupDecisionRegister() {
  els.decisionStatusFilter.addEventListener("change", () => renderDecisions(allDecisions));
}

function renderFilterOptions(select, options) {
  select.replaceChildren();
  for (const option of options) {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    select.appendChild(node);
  }
}

function uniqueValues(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function filterEvidence(evidenceItems) {
  const projectFilter = els.evidenceProjectFilter.value || "all";
  const packageFilter = els.evidencePackageFilter.value || "all";
  const typeFilter = els.evidenceTypeFilter.value || "all";
  return evidenceItems.filter((item) => {
    const projectMatch = projectFilter === "all" || item.projectId === projectFilter;
    const packageMatch = packageFilter === "all" || item.packageId === packageFilter;
    const typeMatch = typeFilter === "all" || item.type === typeFilter;
    return projectMatch && packageMatch && typeMatch;
  });
}

function filterDecisions(decisions) {
  const status = els.decisionStatusFilter.value || "all";
  if (status === "all") return decisions;
  if (status === "pending") {
    return decisions.filter((decision) => decision.selectedOption === "pending");
  }
  return decisions.filter((decision) => decision.selectedOption !== "pending");
}

function renderEvidenceInspector(evidence) {
  const screenshot = evidence.type === "screenshot";
  els.evidenceInspector.innerHTML = `
    <p class="eyebrow">Selected Evidence</p>
    <h4>${escapeHtml(evidence.type.replaceAll("_", " "))}</h4>
    <p>${escapeHtml(evidence.summary)}</p>
    <dl>
      <div><dt>System</dt><dd>${escapeHtml(evidence.source.system)}</dd></div>
      <div><dt>Reference</dt><dd>${escapeHtml(evidence.source.ref)}</dd></div>
      <div><dt>Created</dt><dd>${formatDate(evidence.createdAt)}</dd></div>
    </dl>
    ${screenshot ? renderScreenshotMarkup(evidence) : ""}
  `;
}

function renderEmptyInspector() {
  els.evidenceInspector.innerHTML = `
    <p class="eyebrow">Selected Evidence</p>
    <h4>No matching evidence</h4>
    <p>Adjust filters to inspect available records.</p>
  `;
}

function renderScreenshotMarkup(evidence) {
  return `
    <figure class="screenshot-frame">
      <img src="/${escapeHtml(evidence.source.ref)}" alt="${escapeHtml(evidence.summary)}" />
      <figcaption>${escapeHtml(evidence.viewport)} · ${escapeHtml(evidence.browser)}</figcaption>
    </figure>
  `;
}

function buildScreenshotEvidence(project, pkg) {
  const createdAt = new Date().toISOString();
  const base = {
    projectId: project.id,
    packageId: pkg.id,
    type: "screenshot",
    source: {
      system: "local"
    },
    createdAt,
    browser: "Chrome headless"
  };

  return [
    {
      ...base,
      id: "evidence:screenshot:operator-desktop",
      source: { ...base.source, ref: "evidence/director-dashboard/operator-desktop.png" },
      summary: "Operator Lane desktop screenshot evidence.",
      viewport: "1440x1100"
    },
    {
      ...base,
      id: "evidence:screenshot:ideas-mobile",
      source: { ...base.source, ref: "evidence/director-dashboard/ideas-mobile.png" },
      summary: "Idea Inbox mobile screenshot evidence.",
      viewport: "500x1100"
    }
  ];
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

function setupPageNavigation() {
  for (const link of document.querySelectorAll("[data-page-target]")) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const page = link.dataset.pageTarget;
      history.pushState(null, "", `#${page}`);
      showPage(page);
    });
  }

  window.addEventListener("hashchange", () => showPage(pageFromLocation()));
  showPage(pageFromLocation());
}

function pageFromLocation() {
  const focus = new URLSearchParams(location.search).get("focus");
  if (validPages.has(focus)) return focus;
  const hash = location.hash.replace("#", "");
  return validPages.has(hash) ? hash : "today";
}

function showPage(page) {
  const activePage = validPages.has(page) ? page : "today";
  for (const section of document.querySelectorAll("[data-page]")) {
    section.hidden = section.dataset.page !== activePage;
  }
  for (const link of document.querySelectorAll("[data-page-target]")) {
    const isActive = link.dataset.pageTarget === activePage;
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  document.body.dataset.activePage = activePage;
}

function applyFocusMode() {
  const focus = new URLSearchParams(location.search).get("focus");
  if (focus === "ideas") {
    document.body.classList.add("focus-ideas");
  }
  if (focus === "operator") {
    document.body.classList.add("focus-operator");
  }
  if (focus === "evidence") {
    document.body.classList.add("focus-evidence");
  }
  if (focus === "guardrails") {
    document.body.classList.add("focus-guardrails");
  }
  if (validPages.has(focus)) {
    showPage(focus);
  }
}

function setupOperatorLane(state) {
  restoreOperatorThread();
  restoreOperatorDecisions();
  allDecisions = [...operatorDecisions, ...state.decisions];
  renderDecisions(allDecisions);
  if (!operatorThread.length) {
    operatorThread = [buildOperatorExchange("Summarise current project state and blockers.", state)];
  }
  renderOperatorThread();

  els.operatorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!els.operatorForm.reportValidity()) return;

    const message = normalizeField(els.operatorInput.value, "Summarise current project state.");
    const exchange = buildOperatorExchange(message, state);
    operatorThread.push(exchange);
    if (exchange.requestType === "approval") {
      operatorDecisions.unshift(buildOperatorDecision(exchange, state));
      persistOperatorDecisions();
      allDecisions = [...operatorDecisions, ...state.decisions];
      renderDecisions(allDecisions);
    }
    persistOperatorThread();
    renderOperatorThread();
    els.operatorStatus.textContent = "Operator response prepared locally. No external action was taken.";
  });

  for (const button of document.querySelectorAll("[data-operator-prompt]")) {
    button.addEventListener("click", () => {
      els.operatorInput.value = button.dataset.operatorPrompt;
      els.operatorInput.focus();
    });
  }

  els.clearOperatorThread.addEventListener("click", () => {
    operatorThread = [buildOperatorExchange("Summarise current project state and blockers.", state)];
    persistOperatorThread();
    renderOperatorThread();
    els.operatorStatus.textContent = "Thread reset to the default local status summary.";
  });

  els.exportOperatorThread.addEventListener("click", () => {
    exportJson(
      {
        type: "operator_thread_export",
        exportedAt: new Date().toISOString(),
        entries: operatorThread
      },
      "codex-operator-thread.json"
    );
    els.operatorStatus.textContent = "Operator thread exported as JSON.";
  });
}

function buildOperatorDecision(exchange, state) {
  const project = state.projects[0];
  return {
    id: `decision:operator:${Date.now()}`,
    projectId: project.id,
    madeAt: exchange.createdAt,
    madeBy: "founder-local-preview",
    question: "Approve planning-only package preparation?",
    selectedOption: "approved for planning only",
    optionsConsidered: ["approve planning only", "request changes", "block implementation"],
    effect: "Decision is recorded locally; external Multica/GitHub handoff remains locked until wired."
  };
}

function buildOperatorExchange(message, state) {
  const requestType = classifyOperatorRequest(message);
  const project = state.projects[0];
  const blocker = state.blockers[0];
  const latestEvidence = state.evidence[0];
  const nextPackage = state.packages[0];
  const unsafe = requestType === "unsafe";
  const approval = requestType === "approval";

  return {
    id: `operator:${Date.now()}:${operatorThread.length + 1}`,
    createdAt: new Date().toISOString(),
    founderMessage: message,
    requestType,
    response: {
      status: unsafe ? "refused" : "prepared",
      currentState: `${project.name} is in ${project.currentStage}.`,
      evidence: latestEvidence
        ? `${latestEvidence.type} from ${latestEvidence.source.system}: ${latestEvidence.summary}`
        : "No evidence is available.",
      blocker: blocker
        ? `${blocker.severity}: ${blocker.reason}`
        : "No active blocker recorded.",
      nextSafeAction: unsafe
        ? "Refuse implementation, deployment, or release until planning and approval gates are satisfied."
        : approval
          ? "Record founder approval in the Decision Register before any implementation package is created."
          : project.nextSafeAction,
      commandPreview: buildCommandPreview(requestType, nextPackage),
      refusalReason: unsafe
        ? "The request would skip planning, review, approval, or release gates."
        : null
    }
  };
}

function classifyOperatorRequest(message) {
  const text = message.toLowerCase();
  if (/\b(deploy|release|ship|implement|build|merge|push)\b/.test(text) && /\b(without|skip|now|immediately)\b/.test(text)) {
    return "unsafe";
  }
  if (/\b(approve|accepted|yes|confirm)\b/.test(text)) return "approval";
  if (/\b(plan|planning|council|idea|research)\b/.test(text)) return "planning";
  if (/\b(blocker|status|state|evidence|summary|next)\b/.test(text)) return "status";
  return "general";
}

function buildCommandPreview(requestType, nextPackage) {
  if (requestType === "unsafe") return "No command generated.";
  if (requestType === "approval") {
    return "Create founder-decision evidence, then regenerate a bounded planning or implementation package.";
  }
  if (requestType === "planning") {
    return "Prepare Planning Council package with scope, exclusions, agents, acceptance criteria, and founder decision lock.";
  }
  return `Inspect ${nextPackage?.id ?? "next package"} and report current state, blocker, evidence, and next safe action.`;
}

function renderOperatorThread() {
  els.operatorThread.replaceChildren();
  if (!operatorThread.length) {
    els.operatorThread.appendChild(els.emptyTemplate.content.cloneNode(true));
    return;
  }

  for (const entry of operatorThread) {
    const article = document.createElement("article");
    article.className = `operator-message ${entry.response.status}`;
    article.innerHTML = `
      <header>
        <span class="pill ${entry.response.status === "refused" ? "blocked" : "approved"}">${escapeHtml(entry.requestType)}</span>
        <time>${formatDate(entry.createdAt)}</time>
      </header>
      <div class="founder-line">
        <strong>Founder</strong>
        <p>${escapeHtml(entry.founderMessage)}</p>
      </div>
      <div class="operator-line">
        <strong>Codex Operator</strong>
        <ul>
          <li>${escapeHtml(entry.response.currentState)}</li>
          <li>${escapeHtml(entry.response.evidence)}</li>
          <li>${escapeHtml(entry.response.blocker)}</li>
          <li>${escapeHtml(entry.response.nextSafeAction)}</li>
        </ul>
        <p class="command-preview">${escapeHtml(entry.response.commandPreview)}</p>
        ${entry.response.refusalReason ? `<p class="refusal-note">${escapeHtml(entry.response.refusalReason)}</p>` : ""}
      </div>
    `;
    els.operatorThread.appendChild(article);
  }
}

function restoreOperatorThread() {
  const saved = localStorage.getItem(operatorThreadKey);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) operatorThread = parsed;
  } catch {
    localStorage.removeItem(operatorThreadKey);
  }
}

function restoreOperatorDecisions() {
  const saved = localStorage.getItem(operatorDecisionKey);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) operatorDecisions = parsed;
  } catch {
    localStorage.removeItem(operatorDecisionKey);
  }
}

function persistOperatorThread() {
  localStorage.setItem(operatorThreadKey, JSON.stringify(operatorThread));
}

function persistOperatorDecisions() {
  localStorage.setItem(operatorDecisionKey, JSON.stringify(operatorDecisions));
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
