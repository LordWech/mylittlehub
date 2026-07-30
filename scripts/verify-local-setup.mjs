#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

const requiredFiles = [
  "README.md",
  "docs/QUICK-START.md",
  "docs/RUNBOOK.md",
  "docs/setup/fresh-machine-release.md",
  "docs/director/README.md",
  "docs/setup/validation.md",
  "schemas/director-control-center.schema.json",
  "fixtures/director/sample-project-state.json",
  "scripts/validate-director-contracts.mjs",
  "scripts/build-director-live-state.mjs",
  "scripts/serve-director-dashboard.mjs",
  "scripts/capture-director-dashboard.mjs",
  "scripts/verify-clean-checkout.mjs"
];

console.log("mylittlehub local verification");

for (const file of requiredFiles) {
  if (fs.existsSync(path.join(root, file))) {
    ok(`${file} exists`);
  } else {
    fail(`${file} is missing`);
  }
}

const version = readText("VERSION")?.trim();
const packageJson = readJson("package.json");

if (version && packageJson?.version === version) {
  ok(`package.json version matches VERSION (${version})`);
} else {
  fail(`package.json version does not match VERSION (${version ?? "missing"})`);
}

const readme = readText("README.md") ?? "";
if (version && readme.includes(`v${version}`)) {
  ok(`README current version references v${version}`);
} else {
  fail("README current version is stale");
}

run("director contract validation", process.execPath, ["scripts/validate-director-contracts.mjs"]);
run("node test suite", process.execPath, ["--test"]);

if (failures > 0) {
  console.error(`verify-local-setup: failed (${failures} issue${failures === 1 ? "" : "s"})`);
  process.exit(1);
}

console.log("verify-local-setup: ready");
console.log("next: run `npm run capture:director` when Chrome/Chromium is installed to refresh screenshot evidence.");

function readText(relativePath) {
  try {
    return fs.readFileSync(path.join(root, relativePath), "utf8");
  } catch {
    return null;
  }
}

function readJson(relativePath) {
  const text = readText(relativePath);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    fail(`${relativePath} is not valid JSON`);
    return null;
  }
}

function run(label, command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: "pipe"
  });

  if (result.status === 0) {
    ok(label);
    if (result.stdout.trim()) {
      console.log(indent(result.stdout.trim()));
    }
    return;
  }

  fail(label);
  if (result.stdout.trim()) console.error(indent(result.stdout.trim()));
  if (result.stderr.trim()) console.error(indent(result.stderr.trim()));
}

function ok(message) {
  console.log(`ok: ${message}`);
}

function fail(message) {
  failures += 1;
  console.error(`fail: ${message}`);
}

function indent(text) {
  return text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
}
