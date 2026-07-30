import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("version metadata stays aligned", () => {
  const version = read("VERSION").trim();
  const packageJson = JSON.parse(read("package.json"));
  const readme = read("README.md");
  const changelog = read("CHANGELOG.md");

  assert.equal(packageJson.version, version);
  assert.match(readme, new RegExp(`v${escapeRegExp(version)}`));
  assert.match(changelog, new RegExp(`## v${escapeRegExp(version)} - `));
});

test("new-user runbook is discoverable and runnable", () => {
  const readme = read("README.md");
  const quickStart = read("docs/QUICK-START.md");
  const runbook = read("docs/RUNBOOK.md");
  const packageJson = JSON.parse(read("package.json"));

  assert.match(readme, /docs\/RUNBOOK\.md/);
  assert.match(quickStart, /RUNBOOK\.md/);
  assert.equal(packageJson.scripts.verify, "node scripts/verify-local-setup.mjs");
  assert.equal(packageJson.scripts["verify:external"], "node scripts/verify-external-readiness.mjs");

  for (const command of [
    "npm run verify",
    "npm run verify:external",
    "npm run dev:director",
    "npm run capture:director",
    "./scripts/check-prereqs.sh",
    ".\\scripts\\check-prereqs.ps1"
  ]) {
    assert.match(runbook, new RegExp(escapeRegExp(command)));
  }
});

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
