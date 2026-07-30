const fixtureUrl = "../../fixtures/director/sample-project-state.json";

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
  emptyTemplate: document.querySelector("#empty-state-template")
};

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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
