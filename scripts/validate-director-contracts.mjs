#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const schemaPath = path.join(root, "schemas/director-control-center.schema.json");
const fixturePath = path.join(root, "fixtures/director/sample-project-state.json");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const schema = readJson(schemaPath);
  const state = readJson(fixturePath);
  const errors = validateDirectorState(state, schema);

  if (errors.length > 0) {
    console.error("director contracts: invalid");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log("director contracts: valid");
}

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function validateDirectorState(stateToValidate, schemaDocument) {
  const errors = [];

  for (const key of schemaDocument.required || []) {
    if (!(key in stateToValidate)) {
      errors.push(`missing top-level key: ${key}`);
    }
  }

  if (stateToValidate.schemaVersion !== "dcc.v1") {
    errors.push("schemaVersion must be dcc.v1");
  }

  requireIsoDate("generatedAt", stateToValidate.generatedAt, errors);

  const collections = [
    "projects",
    "packages",
    "agents",
    "evidence",
    "decisions",
    "blockers",
    "exactHeadApprovals",
    "terminalStatusReconciliations"
  ];

  for (const collection of collections) {
    if (!Array.isArray(stateToValidate[collection])) {
      errors.push(`${collection} must be an array`);
    }
  }

  if (errors.length > 0) {
    return errors;
  }

  const projectIds = new Set(stateToValidate.projects.map((project) => project.id));
  const packageIds = new Set(stateToValidate.packages.map((pkg) => pkg.id));
  const agentIds = new Set(stateToValidate.agents.map((agent) => agent.id));
  const evidenceIds = new Set(stateToValidate.evidence.map((evidence) => evidence.id));

  for (const [name, items] of [
    ["projects", stateToValidate.projects],
    ["packages", stateToValidate.packages],
    ["agents", stateToValidate.agents],
    ["evidence", stateToValidate.evidence],
    ["decisions", stateToValidate.decisions],
    ["blockers", stateToValidate.blockers],
    ["exactHeadApprovals", stateToValidate.exactHeadApprovals],
    ["terminalStatusReconciliations", stateToValidate.terminalStatusReconciliations]
  ]) {
    validateUniqueIds(name, items, errors);
  }

  for (const project of stateToValidate.projects) {
    requireFields(`project ${project.id}`, project, [
      "id",
      "name",
      "status",
      "repositoryUrl",
      "multicaWorkspaceId",
      "multicaProjectId",
      "currentStage",
      "nextSafeAction"
    ], errors);
    requireAllowed(`project ${project.id} status`, project.status, ["planning", "building", "reviewing", "blocked", "released", "paused"], errors);
    requireUrl(`project ${project.id} repositoryUrl`, project.repositoryUrl, errors);
  }

  for (const pkg of stateToValidate.packages) {
    requireFields(`package ${pkg.id}`, pkg, [
      "id",
      "projectId",
      "title",
      "status",
      "stage",
      "builderAgentId",
      "reviewerAgentId",
      "releaseAgentId",
      "multicaIssueId",
      "branch",
      "pullRequestUrl",
      "dependencies",
      "acceptanceCriteria",
      "requiredEvidence"
    ], errors);
    requireKnown(`package ${pkg.id} projectId`, pkg.projectId, projectIds, errors);
    requireKnown(`package ${pkg.id} builderAgentId`, pkg.builderAgentId, agentIds, errors);
    requireKnown(`package ${pkg.id} reviewerAgentId`, pkg.reviewerAgentId, agentIds, errors);
    requireKnown(`package ${pkg.id} releaseAgentId`, pkg.releaseAgentId, agentIds, errors);
    requireAllowed(`package ${pkg.id} status`, pkg.status, ["planned", "ready", "building", "review", "revise", "release", "done", "blocked"], errors);
    requireNonEmptyArray(`package ${pkg.id} acceptanceCriteria`, pkg.acceptanceCriteria, errors);
    requireNonEmptyArray(`package ${pkg.id} requiredEvidence`, pkg.requiredEvidence, errors);
  }

  for (const agent of stateToValidate.agents) {
    requireFields(`agent ${agent.id}`, agent, ["id", "name", "runtime", "role", "status", "canBuild", "canReview", "canRelease"], errors);
    requireAllowed(`agent ${agent.id} runtime`, agent.runtime, ["codex", "claude", "other"], errors);
    requireAllowed(`agent ${agent.id} status`, agent.status, ["idle", "running", "queued", "offline"], errors);
  }

  for (const evidence of stateToValidate.evidence) {
    requireFields(`evidence ${evidence.id}`, evidence, ["id", "projectId", "packageId", "type", "source", "summary", "createdAt"], errors);
    requireKnown(`evidence ${evidence.id} projectId`, evidence.projectId, projectIds, errors);
    requireKnown(`evidence ${evidence.id} packageId`, evidence.packageId, packageIds, errors);
    requireAllowed(`evidence ${evidence.id} type`, evidence.type, ["github_pr", "multica_comment", "local_command", "ci_check", "screenshot", "founder_decision", "review", "release"], errors);
    requireFields(`evidence ${evidence.id} source`, evidence.source || {}, ["system", "ref"], errors);
    requireAllowed(`evidence ${evidence.id} source.system`, evidence.source?.system, ["github", "multica", "local", "director"], errors);
    requireIsoDate(`evidence ${evidence.id} createdAt`, evidence.createdAt, errors);
  }

  for (const decision of stateToValidate.decisions) {
    requireFields(`decision ${decision.id}`, decision, ["id", "projectId", "madeAt", "madeBy", "question", "selectedOption", "optionsConsidered", "effect"], errors);
    requireKnown(`decision ${decision.id} projectId`, decision.projectId, projectIds, errors);
    requireIsoDate(`decision ${decision.id} madeAt`, decision.madeAt, errors);
    requireNonEmptyArray(`decision ${decision.id} optionsConsidered`, decision.optionsConsidered, errors);
  }

  for (const blocker of stateToValidate.blockers) {
    requireFields(`blocker ${blocker.id}`, blocker, ["id", "projectId", "packageId", "severity", "reason", "requiresFounderDecision", "createdAt"], errors);
    requireKnown(`blocker ${blocker.id} projectId`, blocker.projectId, projectIds, errors);
    requireKnown(`blocker ${blocker.id} packageId`, blocker.packageId, packageIds, errors);
    requireAllowed(`blocker ${blocker.id} severity`, blocker.severity, ["low", "medium", "high", "critical"], errors);
    requireIsoDate(`blocker ${blocker.id} createdAt`, blocker.createdAt, errors);
  }

  for (const approval of stateToValidate.exactHeadApprovals) {
    requireFields(`exactHeadApproval ${approval.id}`, approval, [
      "id",
      "projectId",
      "packageId",
      "pullRequestUrl",
      "approvedHeadSha",
      "reviewerAgentId",
      "reviewerRuntime",
      "approvedAt",
      "externalEvidenceId"
    ], errors);
    requireKnown(`exactHeadApproval ${approval.id} projectId`, approval.projectId, projectIds, errors);
    requireKnown(`exactHeadApproval ${approval.id} packageId`, approval.packageId, packageIds, errors);
    requireKnown(`exactHeadApproval ${approval.id} reviewerAgentId`, approval.reviewerAgentId, agentIds, errors);
    requireKnown(`exactHeadApproval ${approval.id} externalEvidenceId`, approval.externalEvidenceId, evidenceIds, errors);
    requireSha(`exactHeadApproval ${approval.id} approvedHeadSha`, approval.approvedHeadSha, errors);
    requireUrl(`exactHeadApproval ${approval.id} pullRequestUrl`, approval.pullRequestUrl, errors);
    requireIsoDate(`exactHeadApproval ${approval.id} approvedAt`, approval.approvedAt, errors);
  }

  for (const reconciliation of stateToValidate.terminalStatusReconciliations) {
    requireFields(`terminalStatusReconciliation ${reconciliation.id}`, reconciliation, [
      "id",
      "projectId",
      "issueId",
      "fromStatus",
      "toStatus",
      "reason",
      "reconciledBy",
      "reconciledAt"
    ], errors);
    requireKnown(`terminalStatusReconciliation ${reconciliation.id} projectId`, reconciliation.projectId, projectIds, errors);
    requireKnown(`terminalStatusReconciliation ${reconciliation.id} reconciledBy`, reconciliation.reconciledBy, agentIds, errors);
    requireAllowed(`terminalStatusReconciliation ${reconciliation.id} fromStatus`, reconciliation.fromStatus, ["todo", "in_progress", "in_review", "blocked"], errors);
    requireAllowed(`terminalStatusReconciliation ${reconciliation.id} toStatus`, reconciliation.toStatus, ["done", "blocked", "cancelled"], errors);
    requireIsoDate(`terminalStatusReconciliation ${reconciliation.id} reconciledAt`, reconciliation.reconciledAt, errors);
  }

  for (const approval of stateToValidate.exactHeadApprovals) {
    const evidence = stateToValidate.evidence.find((item) => item.id === approval.externalEvidenceId);
    if (evidence?.source?.system === "local") {
      errors.push(`exactHeadApproval ${approval.id} must use external review evidence, not local evidence`);
    }
  }

  return errors;
}

function validateUniqueIds(collectionName, items, errors) {
  const seen = new Set();
  for (const item of items) {
    if (!item.id) {
      errors.push(`${collectionName} item missing id`);
      continue;
    }
    if (seen.has(item.id)) {
      errors.push(`${collectionName} duplicate id: ${item.id}`);
    }
    seen.add(item.id);
  }
}

function requireFields(label, object, fields, errors) {
  for (const field of fields) {
    if (!(field in object)) {
      errors.push(`${label} missing field: ${field}`);
    }
  }
}

function requireKnown(label, value, knownValues, errors) {
  if (!knownValues.has(value)) {
    errors.push(`${label} references unknown id: ${value}`);
  }
}

function requireAllowed(label, value, allowed, errors) {
  if (!allowed.includes(value)) {
    errors.push(`${label} must be one of: ${allowed.join(", ")}`);
  }
}

function requireNonEmptyArray(label, value, errors) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${label} must be a non-empty array`);
  }
}

function requireIsoDate(label, value, errors) {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    errors.push(`${label} must be an ISO date-time string`);
  }
}

function requireUrl(label, value, errors) {
  if (typeof value !== "string" || !/^https?:\/\//.test(value)) {
    errors.push(`${label} must be an http(s) URL`);
  }
}

function requireSha(label, value, errors) {
  if (typeof value !== "string" || !/^[a-f0-9]{40}$/.test(value)) {
    errors.push(`${label} must be a 40-character lowercase git SHA`);
  }
}
