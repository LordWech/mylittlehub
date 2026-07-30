#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const requiredMulticaEnv = [
  "GITHUB_APP_SLUG",
  "GITHUB_WEBHOOK_SECRET",
  "GITHUB_APP_ID",
  "GITHUB_APP_PRIVATE_KEY"
];
const envFiles = [
  path.join(os.homedir(), ".multica/server/.env"),
  path.join(root, ".env"),
  path.join(root, ".env.local")
];
const multicaBaseUrl = process.env.MULTICA_BASE_URL || "https://multica.schoolos.uk";
const state = {
  failures: 0,
  warnings: 0
};

console.log("mylittlehub external readiness verification");
console.log("mode: read-only");

const remoteUrl = runCapture("git remote origin", "git", ["remote", "get-url", "origin"]);
const repo = remoteUrl ? parseGitHubRemote(remoteUrl.stdout.trim()) : null;
if (repo) {
  ok(`repository target: ${repo.owner}/${repo.name}`);
} else {
  fail("could not resolve GitHub owner/repo from origin remote");
}

if (runCheck("gh auth status", "gh", ["auth", "status"])) {
  ok("GitHub CLI authenticated");
}

if (repo) {
  runCheck(`GitHub repo visible: ${repo.owner}/${repo.name}`, "gh", [
    "repo",
    "view",
    `${repo.owner}/${repo.name}`,
    "--json",
    "nameWithOwner,visibility"
  ]);

  runOptionalCheck("GitHub App installation visible through current GitHub auth", "gh", [
    "api",
    `repos/${repo.owner}/${repo.name}/installation`,
    "--jq",
    ".id"
  ], "normal GitHub CLI auth may not be allowed to inspect GitHub App installation records; confirm with a PR/webhook drill");

  const workflows = runCapture("GitHub Actions workflows", "gh", [
    "api",
    `repos/${repo.owner}/${repo.name}/actions/workflows`,
    "--jq",
    ".total_count"
  ]);
  if (workflows?.ok) {
    const total = Number(workflows.stdout.trim());
    if (Number.isFinite(total) && total > 0) {
      ok(`GitHub Actions workflows visible (${total})`);
      checkLatestWorkflowRun();
    } else {
      warn("no GitHub Actions workflows found for this repository");
    }
  }

  runCheck("pull request API visible", "gh", [
    "api",
    `repos/${repo.owner}/${repo.name}/pulls?state=open&per_page=1`,
    "--jq",
    "length"
  ]);
}

const envMap = collectEnv();
for (const key of requiredMulticaEnv) {
  if (envMap.has(key)) {
    ok(`${key} configured`);
  } else {
    warn(`${key} not found in process env or known local env files`);
  }
}

await checkUrl(multicaBaseUrl);

if (state.failures > 0) {
  console.error(`external readiness: failed (${state.failures} failure${state.failures === 1 ? "" : "s"}, ${state.warnings} warning${state.warnings === 1 ? "" : "s"})`);
  process.exit(1);
}

if (state.warnings > 0) {
  console.log(`external readiness: needs attention (${state.warnings} warning${state.warnings === 1 ? "" : "s"})`);
  process.exit(0);
}

console.log("external readiness: ready");

function collectEnv() {
  const values = new Map(Object.entries(process.env));
  for (const file of envFiles) {
    if (!fs.existsSync(file)) continue;
    ok(`env file found: ${displayPath(file)}`);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=/);
      if (match) values.set(match[1], "present");
    }
  }
  return values;
}

async function checkUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal
    });
    if (response.status < 500) {
      ok(`Multica URL reachable: ${url} (${response.status})`);
    } else {
      warn(`Multica URL returned server status ${response.status}: ${url}`);
    }
  } catch (error) {
    warn(`Multica URL not reachable: ${url} (${error.message})`);
  } finally {
    clearTimeout(timeout);
  }
}

function parseGitHubRemote(remote) {
  const httpsMatch = remote.match(/^https:\/\/github\.com\/([^/]+)\/([^/.]+)(?:\.git)?$/);
  if (httpsMatch) return { owner: httpsMatch[1], name: httpsMatch[2] };

  const sshMatch = remote.match(/^git@github\.com:([^/]+)\/([^/.]+)(?:\.git)?$/);
  if (sshMatch) return { owner: sshMatch[1], name: sshMatch[2] };

  return null;
}

function runCheck(label, command, args) {
  const result = runCapture(label, command, args);
  if (result?.ok) {
    ok(label);
    return true;
  }
  fail(label);
  return false;
}

function runOptionalCheck(label, command, args, fallbackMessage) {
  const result = runCapture(label, command, args);
  if (result?.ok) {
    ok(label);
    return true;
  }
  warn(`${label} unavailable; ${fallbackMessage}`);
  return false;
}

function runCapture(label, command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: "pipe"
  });

  if (result.status === 0) {
    return { ok: true, stdout: result.stdout, stderr: result.stderr };
  }

  if (result.error?.code === "ENOENT") {
    fail(`${command} not found for ${label}`);
    return null;
  }

  const detail = (result.stderr || result.stdout || "").trim();
  if (detail) {
    console.error(indent(detail));
  }
  return { ok: false, stdout: result.stdout, stderr: result.stderr };
}

function checkLatestWorkflowRun() {
  const latest = runCapture("latest GitHub Actions run", "gh", [
    "run",
    "list",
    "--limit",
    "1",
    "--json",
    "databaseId,status,conclusion,workflowName,createdAt"
  ]);

  if (!latest?.ok || !latest.stdout.trim()) {
    warn("latest GitHub Actions run could not be inspected");
    return;
  }

  let runs;
  try {
    runs = JSON.parse(latest.stdout);
  } catch {
    warn("latest GitHub Actions run returned unexpected JSON");
    return;
  }

  const run = runs[0];
  if (!run) {
    warn("no GitHub Actions runs found yet");
    return;
  }

  if (run.status === "completed" && run.conclusion === "success") {
    ok(`latest GitHub Actions run passed: ${run.workflowName}`);
    return;
  }

  warn(`latest GitHub Actions run is ${run.status}/${run.conclusion ?? "unknown"}: ${run.workflowName}`);
  reportWorkflowAnnotations(run.databaseId);
}

function reportWorkflowAnnotations(runId) {
  const jobs = runCapture("latest GitHub Actions jobs", "gh", [
    "api",
    `repos/${currentRepo().owner}/${currentRepo().name}/actions/runs/${runId}/jobs`,
    "--jq",
    ".jobs[].id"
  ]);

  if (!jobs?.ok || !jobs.stdout.trim()) return;

  for (const jobId of jobs.stdout.trim().split(/\s+/)) {
    const annotations = runCapture(`annotations for job ${jobId}`, "gh", [
      "api",
      `repos/${currentRepo().owner}/${currentRepo().name}/check-runs/${jobId}/annotations`,
      "--jq",
      ".[].message"
    ]);
    const message = annotations?.stdout.trim();
    if (message) {
      warn(`GitHub Actions annotation: ${message}`);
    }
  }
}

function currentRepo() {
  const remote = runCapture("git remote origin", "git", ["remote", "get-url", "origin"]);
  const repo = remote ? parseGitHubRemote(remote.stdout.trim()) : null;
  return repo ?? { owner: "", name: "" };
}

function ok(message) {
  console.log(`ok: ${message}`);
}

function warn(message) {
  state.warnings += 1;
  console.warn(`warning: ${message}`);
}

function fail(message) {
  state.failures += 1;
  console.error(`fail: ${message}`);
}

function indent(text) {
  return text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
}

function displayPath(file) {
  return file.startsWith(os.homedir()) ? file.replace(os.homedir(), "~") : file;
}
