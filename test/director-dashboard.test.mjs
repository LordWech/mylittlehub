import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync(path.join(root, "app/director-dashboard/index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app/director-dashboard/app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "app/director-dashboard/styles.css"), "utf8");
const server = fs.readFileSync(path.join(root, "scripts/serve-director-dashboard.mjs"), "utf8");

test("dashboard avoids external mutations and keeps fixture fallback", () => {
  assert.match(app, /sample-project-state\.json/);
  assert.match(app, /\/api\/director-state/);
  assert.match(app, /location\.search/);
  assert.match(app, /\?live=1/);
  assert.doesNotMatch(app, /\bPOST\b|\bPUT\b|\bPATCH\b|\bDELETE\b/);
  assert.doesNotMatch(app, /fetch\([^)]*method/i);
});

test("director server supports optional basic auth for tunnel exposure", () => {
  assert.match(server, /DIRECTOR_BASIC_AUTH/);
  assert.match(server, /www-authenticate/);
  assert.match(server, /nodeTimingSafeEqual/);
  assert.match(server, /Authentication required/);
});

test("dashboard exposes DCC-002 required sections", () => {
  for (const id of ["programme", "operator", "packages", "evidence", "decisions", "guardrails"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test("dashboard navigation uses separate tab pages instead of a continuous scroll", () => {
  for (const page of ["today", "operator", "work", "guardrails", "ideas", "evidence", "decisions"]) {
    assert.match(html, new RegExp(`data-page-target="${page}"`));
  }
  assert.match(html, /data-page="today"/);
  assert.match(html, /data-page="work"/);
  assert.match(app, /showPage/);
  assert.match(app, /data-page/);
  assert.match(css, /\[data-page\]\[hidden\]/);
});

test("dashboard root preview uses absolute asset URLs", () => {
  assert.match(html, /href="\/app\/director-dashboard\/styles\.css"/);
  assert.match(html, /src="\/app\/director-dashboard\/app\.js"/);
});

test("dashboard supports focused Idea Inbox evidence capture", () => {
  assert.match(app, /focus.*ideas/s);
  assert.match(css, /\.focus-ideas/);
});

test("dashboard supports DCC-004 operator lane and focused evidence capture", () => {
  assert.match(html, /id="operator-form"/);
  assert.match(html, /id="operator-thread"/);
  assert.match(app, /operator_thread_export/);
  assert.match(app, /classifyOperatorRequest/);
  assert.match(css, /\.focus-operator/);
});

test("dashboard supports DCC-005 evidence gallery and decision register", () => {
  assert.match(html, /id="evidence-project-filter"/);
  assert.match(html, /id="evidence-package-filter"/);
  assert.match(html, /id="evidence-type-filter"/);
  assert.match(html, /id="evidence-inspector"/);
  assert.match(html, /id="decision-status-filter"/);
  assert.match(app, /buildScreenshotEvidence/);
  assert.match(app, /renderEvidenceInspector/);
  assert.match(css, /\.evidence-layout/);
  assert.match(css, /\.decision-ledger/);
});

test("evidence gallery supports screenshot metadata and focused capture", () => {
  assert.match(app, /Chrome headless/);
  assert.match(app, /viewport/);
  assert.match(app, /focus.*evidence/s);
  assert.match(css, /\.focus-evidence/);
  assert.match(app, /screenshot-frame/);
  assert.match(css, /\.screenshot-frame/);
  assert.match(css, /max-height: 340px/);
});

test("dashboard supports DCC-006 guardrail automation", () => {
  assert.match(html, /id="guardrail-gate"/);
  assert.match(html, /id="guardrail-summary"/);
  assert.match(app, /buildGuardrailWarnings/);
  assert.match(app, /same-runtime review/);
  assert.match(app, /missing CI evidence/);
  assert.match(app, /missing screenshot evidence/);
  assert.match(app, /blocksAutopilot/);
  assert.match(css, /\.focus-guardrails/);
});

test("guardrails block autopilot through hard stop gates", () => {
  assert.match(app, /Autopilot blocked/);
  assert.match(app, /hard stop/);
  assert.match(app, /Founder decision is still required/);
  assert.match(app, /Assign review to an independent runtime/);
});

test("operator lane refuses unsafe commands and records local approvals", () => {
  assert.match(app, /status: unsafe \? "refused" : "prepared"/);
  assert.match(app, /skip planning, review, approval, or release gates/);
  assert.match(app, /buildOperatorDecision/);
  assert.match(app, /operatorDecisions\.unshift/);
});

test("dashboard exposes DCC-003 idea inbox and planning launcher", () => {
  assert.match(html, /id="ideas"/);
  assert.match(html, /id="idea-form"/);
  assert.match(html, /id="planning-preview-output"/);
  assert.match(app, /planning_package_preview/);
  assert.match(app, /No implementation package may start from this raw idea/);
});

test("planning launcher only exports local JSON", () => {
  assert.match(app, /localStorage\.setItem/);
  assert.match(app, /URL\.createObjectURL/);
  assert.match(html, /I confirm this creates a planning package preview only/);
  assert.doesNotMatch(app, /api\.github\.com|fetch\(["'`]https?:/i);
});

test("operator lane does not call external systems", () => {
  assert.doesNotMatch(app, /api\.github\.com|multica\.schoolos|fetch\(["'`]https?:/i);
});

test("dashboard includes empty and error states", () => {
  assert.match(html, /empty-state-template/);
  assert.match(app, /renderError/);
  assert.match(css, /\.empty-state/);
  assert.match(css, /\.error-state/);
});

test("dashboard CSS avoids full-viewport height trap", () => {
  assert.doesNotMatch(css, /100vh|h-screen/);
  assert.match(css, /100dvh/);
});
