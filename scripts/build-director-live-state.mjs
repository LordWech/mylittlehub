#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const defaultWorkspaceId = "db783501-c652-4939-a1b2-ac9af1dea4ca";
const defaultProjectId = "811114ab-276d-43cb-a091-8ef053d9921a";
const defaultRepository = "LordWech/mylittlehub";
const defaultRepositoryUrl = "https://github.com/LordWech/mylittlehub";

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const state = buildDirectorState();
    process.stdout.write(`${JSON.stringify(state, null, 2)}\n`);
  } catch (error) {
    console.error(`build-director-live-state: ${error.message}`);
    process.exit(1);
  }
}

export function buildDirectorState(options = {}) {
  const workspaceId = options.workspaceId || process.env.DIRECTOR_MULTICA_WORKSPACE_ID || defaultWorkspaceId;
  const projectId = options.projectId || process.env.DIRECTOR_MULTICA_PROJECT_ID || defaultProjectId;
  const repository = options.repository || process.env.DIRECTOR_GITHUB_REPOSITORY || defaultRepository;
  const repositoryUrl = options.repositoryUrl || process.env.DIRECTOR_REPOSITORY_URL || `https://github.com/${repository}`;
  const now = options.now || new Date().toISOString();

  const projects = readMulticaJson(["project", "list", "--workspace-id", workspaceId, "--output", "json"]);
  const agents = readMulticaJson(["agent", "list", "--workspace-id", workspaceId, "--output", "json"]);
  const issues = readBestEffort(() => readMulticaJson(["issue", "list", "--project", projectId, "--limit", "50", "--output", "json"]), []);
  const pullRequests = readBestEffort(() => readGhJson(["pr", "list", "--repo", repository, "--state", "all", "--limit", "25", "--json", "number,title,state,url,headRefName,headRefOid,updatedAt,mergedAt,statusCheckRollup"]), []);

  return buildDirectorStateFromPayloads({
    projects,
    agents,
    issues,
    pullRequests,
    workspaceId,
    projectId,
    repositoryUrl,
    now
  });
}

export function buildDirectorStateFromPayloads(input) {
  const now = input.now || new Date().toISOString();
  const workspaceId = input.workspaceId || defaultWorkspaceId;
  const preferredProjectId = input.projectId || defaultProjectId;
  const repositoryUrl = input.repositoryUrl || defaultRepositoryUrl;
  const multicaProjects = asList(input.projects, ["projects"]);
  const multicaAgents = asList(input.agents, ["agents"]);
  const multicaIssues = asList(input.issues, ["issues"]);
  const pullRequests = asList(input.pullRequests, ["pullRequests"]);

  const agents = normaliseAgents(multicaAgents);
  const requiredAgents = ensureRequiredAgents(agents);
  const projects = normaliseProjects(multicaProjects, {
    workspaceId,
    preferredProjectId,
    repositoryUrl,
    issues: multicaIssues
  });
  const primaryProject = projects[0] || fallbackProject(workspaceId, preferredProjectId, repositoryUrl);
  const packages = normalisePackages(multicaIssues, {
    project: primaryProject,
    agents: requiredAgents,
    pullRequests
  });
  const fallbackPackage = packages[0] || fallbackPackageForProject(primaryProject, requiredAgents);
  const allPackages = packages.length ? packages : [fallbackPackage];
  const evidence = buildEvidence({
    project: primaryProject,
    packages: allPackages,
    pullRequests,
    issues: multicaIssues,
    now
  });
  const blockers = buildBlockers(primaryProject, allPackages, multicaIssues, now);

  return {
    schemaVersion: "dcc.v1",
    generatedAt: now,
    projects,
    packages: allPackages,
    agents: requiredAgents,
    evidence,
    decisions: [],
    blockers,
    exactHeadApprovals: [],
    terminalStatusReconciliations: []
  };
}

function readMulticaJson(args) {
  return runJson("multica", args);
}

function readGhJson(args) {
  return runJson("gh", args);
}

function runJson(command, args) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    stdio: "pipe"
  });

  if (result.status !== 0) {
    const details = result.stderr.trim() || result.stdout.trim() || `exit ${result.status}`;
    throw new Error(`${command} ${args.slice(0, 2).join(" ")} failed: ${details}`);
  }

  return JSON.parse(result.stdout || "[]");
}

function readBestEffort(reader, fallback) {
  try {
    return reader();
  } catch {
    return fallback;
  }
}

function asList(payload, keys) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  for (const key of ["data", "items", "results"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
}

function normaliseAgents(multicaAgents) {
  return multicaAgents.map((agent) => {
    const name = stringValue(agent.name, "Unknown Agent");
    return {
      id: agentId(name),
      name,
      runtime: runtimeForAgent(agent),
      role: roleForAgent(name, agent.description),
      status: statusForAgent(agent.status),
      canBuild: canBuild(name),
      canReview: canReview(name),
      canRelease: canRelease(name)
    };
  });
}

function ensureRequiredAgents(agents) {
  const byId = new Map(agents.map((agent) => [agent.id, agent]));
  for (const fallback of [
    {
      id: "agent:claude-frontend-builder",
      name: "Claude Frontend Builder",
      runtime: "claude",
      role: "Frontend builder",
      status: "offline",
      canBuild: true,
      canReview: false,
      canRelease: false
    },
    {
      id: "agent:codex-implementation-reviewer",
      name: "Codex Implementation Reviewer",
      runtime: "codex",
      role: "Implementation reviewer",
      status: "offline",
      canBuild: false,
      canReview: true,
      canRelease: false
    },
    {
      id: "agent:codex-release-engineer",
      name: "Codex Release Engineer",
      runtime: "codex",
      role: "Release verifier",
      status: "offline",
      canBuild: false,
      canReview: true,
      canRelease: true
    }
  ]) {
    if (!byId.has(fallback.id)) byId.set(fallback.id, fallback);
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function normaliseProjects(multicaProjects, options) {
  const records = multicaProjects.length
    ? multicaProjects
    : [{ id: options.preferredProjectId, title: "mylittlehub Live Readiness", status: "in_progress", workspace_id: options.workspaceId }];

  return records.map((project) => {
    const openIssue = options.issues.find((issue) => !["done", "cancelled"].includes(stringValue(issue.status, "").toLowerCase()));
    return {
      id: projectId(project.title || project.name || project.id),
      name: stringValue(project.title || project.name, "mylittlehub Live Readiness"),
      status: projectStatus(project.status),
      repositoryUrl: options.repositoryUrl,
      multicaWorkspaceId: stringValue(project.workspace_id || project.workspaceId, options.workspaceId),
      multicaProjectId: stringValue(project.id, options.preferredProjectId),
      currentStage: openIssue ? `Active package: ${openIssue.identifier || openIssue.number || openIssue.id}` : "Live read-only monitoring",
      nextSafeAction: openIssue ? `Review ${openIssue.title}` : "Use live state for monitoring; keep package execution in Multica/GitHub."
    };
  });
}

function normalisePackages(issues, options) {
  const projectIdValue = options.project.id;
  const builder = chooseAgent(options.agents, (agent) => agent.canBuild && agent.runtime === "claude") || chooseAgent(options.agents, (agent) => agent.canBuild);
  const reviewer = chooseAgent(options.agents, (agent) => agent.canReview && agent.runtime !== builder?.runtime) || chooseAgent(options.agents, (agent) => agent.canReview);
  const release = chooseAgent(options.agents, (agent) => agent.canRelease) || reviewer;

  return issues.map((issue, index) => {
    const pullRequest = findPullRequestForIssue(issue, options.pullRequests);
    return {
      id: packageId(issue.identifier || issue.number || issue.id || `package-${index + 1}`),
      projectId: projectIdValue,
      title: stringValue(issue.title, `Package ${index + 1}`),
      status: packageStatus(issue.status),
      stage: Number(issue.stage) || 1,
      builderAgentId: builder.id,
      reviewerAgentId: reviewer.id,
      releaseAgentId: release.id,
      multicaIssueId: stringValue(issue.identifier || issue.number || issue.id, `issue-${index + 1}`),
      branch: branchForIssue(issue, pullRequest),
      pullRequestUrl: pullRequest?.url || urlFromMetadata(issue.metadata) || null,
      dependencies: [],
      acceptanceCriteria: acceptanceCriteriaForIssue(issue),
      requiredEvidence: ["github_pr", "ci_check", "screenshot", "exact_head_approval"]
    };
  });
}

function buildEvidence({ project, packages, pullRequests, issues, now }) {
  const evidence = [];
  for (const pullRequest of pullRequests) {
    const pkg = findPackageForPullRequest(packages, pullRequest) || packages[0];
    if (!pkg) continue;
    evidence.push({
      id: evidenceId(`github-pr-${pullRequest.number}`),
      projectId: project.id,
      packageId: pkg.id,
      type: "github_pr",
      source: { system: "github", ref: pullRequest.url },
      summary: `PR #${pullRequest.number}: ${pullRequest.title} (${pullRequest.state})`,
      createdAt: isoOrNow(pullRequest.updatedAt || pullRequest.mergedAt, now)
    });
    for (const check of pullRequest.statusCheckRollup || []) {
      evidence.push({
        id: evidenceId(`ci-${pullRequest.number}-${check.name || check.workflowName || "check"}`),
        projectId: project.id,
        packageId: pkg.id,
        type: "ci_check",
        source: { system: "github", ref: check.detailsUrl || pullRequest.url },
        summary: `${check.workflowName || "Workflow"} / ${check.name || "check"}: ${check.conclusion || check.status || "unknown"}`,
        createdAt: isoOrNow(check.completedAt || check.startedAt || pullRequest.updatedAt, now)
      });
    }
  }

  for (const issue of issues) {
    const pkg = packages.find((candidate) => candidate.multicaIssueId === stringValue(issue.identifier || issue.number || issue.id, ""));
    if (!pkg) continue;
    evidence.push({
      id: evidenceId(`multica-${pkg.multicaIssueId}`),
      projectId: project.id,
      packageId: pkg.id,
      type: "multica_comment",
      source: { system: "multica", ref: pkg.multicaIssueId },
      summary: `${pkg.multicaIssueId} is ${issue.status || "tracked"} in Multica.`,
      createdAt: isoOrNow(issue.updated_at || issue.created_at, now)
    });
  }

  return uniqueById(evidence);
}

function buildBlockers(project, packages, issues, now) {
  return issues
    .filter((issue) => stringValue(issue.status, "").toLowerCase() === "blocked")
    .map((issue, index) => {
      const pkg = packages.find((candidate) => candidate.multicaIssueId === stringValue(issue.identifier || issue.number || issue.id, "")) || packages[0];
      return {
        id: blockerId(issue.identifier || issue.number || issue.id || `blocker-${index + 1}`),
        projectId: project.id,
        packageId: pkg.id,
        severity: "high",
        reason: stringValue(issue.title, "Blocked Multica issue"),
        requiresFounderDecision: false,
        createdAt: isoOrNow(issue.updated_at || issue.created_at, now)
      };
    });
}

function fallbackProject(workspaceId, projectIdValue, repositoryUrl) {
  return {
    id: "project:mylittlehub-live-readiness",
    name: "mylittlehub Live Readiness",
    status: "planning",
    repositoryUrl,
    multicaWorkspaceId: workspaceId,
    multicaProjectId: projectIdValue,
    currentStage: "Live read-only monitoring",
    nextSafeAction: "Connect Multica and GitHub read access, then refresh the dashboard."
  };
}

function fallbackPackageForProject(project, agents) {
  const builder = chooseAgent(agents, (agent) => agent.canBuild) || agents[0];
  const reviewer = chooseAgent(agents, (agent) => agent.canReview && agent.runtime !== builder?.runtime) || agents[1] || builder;
  const release = chooseAgent(agents, (agent) => agent.canRelease) || reviewer;
  return {
    id: "package:live-readonly-monitoring",
    projectId: project.id,
    title: "Live read-only monitoring",
    status: "ready",
    stage: 1,
    builderAgentId: builder.id,
    reviewerAgentId: reviewer.id,
    releaseAgentId: release.id,
    multicaIssueId: "live-readonly",
    branch: "main",
    pullRequestUrl: null,
    dependencies: [],
    acceptanceCriteria: ["Director dashboard can read live status without mutating external systems."],
    requiredEvidence: ["local_command", "github_pr", "ci_check"]
  };
}

function chooseAgent(agents, predicate) {
  return agents.find(predicate);
}

function runtimeForAgent(agent) {
  const text = `${agent.name || ""} ${agent.runtime_id || ""} ${agent.runtime_mode || ""} ${agent.description || ""}`.toLowerCase();
  if (text.includes("claude")) return "claude";
  if (text.includes("codex") || text.includes("openai")) return "codex";
  return "other";
}

function roleForAgent(name, description) {
  const text = `${name} ${description || ""}`.toLowerCase();
  if (text.includes("release")) return "Release verifier";
  if (text.includes("review")) return "Implementation reviewer";
  if (text.includes("frontend") || text.includes("design")) return "Frontend builder";
  if (text.includes("backend") || text.includes("security")) return "Backend and security";
  if (text.includes("planner") || text.includes("planning")) return "Planning council";
  return "Workspace agent";
}

function canBuild(name) {
  return /builder|frontend|backend|engineer|designer|claude/i.test(name) && !/reviewer|release/i.test(name);
}

function canReview(name) {
  return /review|security|release|codex|qa|critic/i.test(name);
}

function canRelease(name) {
  return /release|lead|controller/i.test(name);
}

function statusForAgent(status) {
  const value = stringValue(status, "offline").toLowerCase();
  if (["running", "working", "active"].includes(value)) return "running";
  if (["queued", "pending"].includes(value)) return "queued";
  if (["idle", "online", "available"].includes(value)) return "idle";
  return "offline";
}

function projectStatus(status) {
  const value = stringValue(status, "planning").toLowerCase();
  if (value === "done" || value === "completed") return "released";
  if (value === "blocked") return "blocked";
  if (value === "paused") return "paused";
  if (value === "in_review") return "reviewing";
  if (value === "in_progress") return "building";
  return "planning";
}

function packageStatus(status) {
  const value = stringValue(status, "ready").toLowerCase();
  if (value === "todo" || value === "backlog") return "planned";
  if (value === "in_progress") return "building";
  if (value === "in_review") return "review";
  if (value === "cancelled") return "blocked";
  if (["planned", "ready", "building", "review", "revise", "release", "done", "blocked"].includes(value)) return value;
  return "ready";
}

function findPullRequestForIssue(issue, pullRequests) {
  const refs = [
    stringValue(issue.identifier, ""),
    issue.number ? `SAM-${issue.number}` : "",
    stringValue(issue.title, ""),
    stringValue(issue.metadata?.branch, "")
  ].filter(Boolean);
  return pullRequests.find((pullRequest) => refs.some((ref) => includesLoose(pullRequest.title, ref) || includesLoose(pullRequest.headRefName, ref)));
}

function findPackageForPullRequest(packages, pullRequest) {
  return packages.find((pkg) => includesLoose(pullRequest.title, pkg.multicaIssueId) || includesLoose(pullRequest.headRefName, pkg.branch));
}

function branchForIssue(issue, pullRequest) {
  return stringValue(issue.metadata?.branch || issue.properties?.branch || pullRequest?.headRefName, "unassigned");
}

function urlFromMetadata(metadata) {
  const value = metadata?.pullRequestUrl || metadata?.pull_request_url || metadata?.pr_url || metadata?.pr;
  return typeof value === "string" && /^https?:\/\//.test(value) ? value : null;
}

function acceptanceCriteriaForIssue(issue) {
  const description = stringValue(issue.description, "").trim();
  if (!description) return [`Complete ${stringValue(issue.title, "the package")} with reviewable evidence.`];
  const lines = description.split(/\r?\n/).map((line) => line.replace(/^[-*]\s*/, "").trim()).filter(Boolean);
  return lines.slice(0, 3).length ? lines.slice(0, 3) : [description.slice(0, 160)];
}

function stringValue(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function includesLoose(value, search) {
  return stringValue(value, "").toLowerCase().includes(stringValue(search, "").toLowerCase());
}

function isoOrNow(value, now) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? now : date.toISOString();
}

function slug(value) {
  const output = stringValue(String(value), "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return output || "item";
}

function agentId(value) {
  return `agent:${slug(value)}`;
}

function projectId(value) {
  return `project:${slug(value)}`;
}

function packageId(value) {
  return `package:${slug(value)}`;
}

function evidenceId(value) {
  return `evidence:${slug(value)}`;
}

function blockerId(value) {
  return `blocker:${slug(value)}`;
}

function uniqueById(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
