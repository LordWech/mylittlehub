import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync(path.join(root, "app/director-dashboard/index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app/director-dashboard/app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "app/director-dashboard/styles.css"), "utf8");

test("dashboard is read-only and fixture-backed", () => {
  assert.match(app, /sample-project-state\.json/);
  assert.doesNotMatch(app, /\bPOST\b|\bPUT\b|\bPATCH\b|\bDELETE\b/);
  assert.doesNotMatch(html, /<form\b/i);
});

test("dashboard exposes DCC-002 required sections", () => {
  for (const id of ["programme", "packages", "evidence", "decisions", "guardrails"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test("dashboard root preview uses absolute asset URLs", () => {
  assert.match(html, /href="\/app\/director-dashboard\/styles\.css"/);
  assert.match(html, /src="\/app\/director-dashboard\/app\.js"/);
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
