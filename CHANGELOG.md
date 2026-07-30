# Changelog

## v0.3.18 - 2026-07-30

- Added optional Basic Auth for the Director dashboard server through
  `DIRECTOR_BASIC_AUTH=user:password`.
- Documented Cloudflare Tunnel exposure for the live Director dashboard with a
  password gate.

## v0.3.17 - 2026-07-30

- Connected the Director dashboard live preview to Multica issue comments and
  agent run history.
- Added exact-head approval extraction from Multica review comments and ignored
  stale approvals that no longer match the current PR head.
- Added live terminal-status reconciliation and failed CI/run blocker mapping.
- Allowed `/?live=1` to request live read-only state from the browser while
  keeping fixture fallback available.

## v0.3.16 - 2026-07-30

- Simplified the Director dashboard first screen into a calm daily brief.
- Replaced cockpit-style density with clearer labels, neutral colors, and
  plain-language sections for current work, next action, and attention items.
- Changed top navigation from long-scroll anchors into separate tabbed pages.
- Preserved existing read-only dashboard functionality, focused views, and
  screenshot evidence.

## v0.3.15 - 2026-07-30

- Added an opt-in live read-only Director state adapter for Multica and GitHub.
- Added `/api/director-state` to the local dashboard server with fixture
  fallback when live systems are unavailable.
- Documented live dashboard preview settings for fresh-machine setup.

## v0.3.14 - 2026-07-30

- Rebuilt the Director Control Center visual concept from Claude's Mission
  Control direction.
- Replaced the previous light long-scroll dashboard feel with a dark cockpit,
  top command navigation, and fixed work-zone grid.
- Kept the same fixture-backed information, DOM hooks, and read-only behavior
  while refreshing screenshot evidence.

## v0.3.13 - 2026-07-30

- Redesigned the Director Control Center UI with Claude Frontend Builder using
  a cleaner neutral dashboard direction.
- Reworked the left navigation into a compact rail on desktop and a safer
  stacked layout on mobile.
- Refreshed dashboard screenshot evidence after the redesign.

## v0.3.12 - 2026-07-30

- Added a fresh-machine release guide for Mac, Linux, and Windows setup
  baselines.
- Added `npm run verify:clean` to clone the repo into a temporary folder and
  verify the setup from a clean checkout.
- Linked the clean-checkout proof into the runbook, quick start, README, and
  release discipline checklist.

## v0.3.11 - 2026-07-30

- Added the tiny PR/webhook drill to the runbook.
- Documented Multica PR snapshot hydration troubleshooting.
- Documented stale GitHub App installation mappings as a cause of
  `checks_total=0` when GitHub Actions and webhook delivery are both green.

## v0.3.10 - 2026-07-30

- Added manual `workflow_dispatch` support to the GitHub Actions verification
  workflow.
- Made the setup repository public after a committed secret scan found no env
  files, private keys, or obvious secret assignments.

## v0.3.9 - 2026-07-30

- Added latest GitHub Actions run inspection to `npm run verify:external`.
- Documented GitHub billing/spending-limit failures that block jobs before test
  steps start.

## v0.3.8 - 2026-07-30

- Added `npm run verify:external` for read-only GitHub and Multica readiness
  checks.
- Documented the external verification step in the README, Quick Start, and
  runbook.
- Added a GitHub Actions verification workflow for contract and test gates.

## v0.3.7 - 2026-07-30

- Added a new-machine runbook for fresh clone setup, verification, dashboard
  preview, screenshot evidence, and troubleshooting.
- Added `npm run verify` for local repository health checks.
- Added repo hygiene tests that keep version metadata and runbook links aligned.

## v0.3.6 - 2026-07-30

- Implemented `DCC-006` Guardrail Automation.
- Added computed warnings for same-runtime review, missing PR, missing CI,
  missing screenshots, unresolved founder decisions, release approval, and
  terminal-status reconciliation.
- Added an autopilot gate summary that blocks autonomous advance on hard stops.

## v0.3.5 - 2026-07-30

- Implemented `DCC-005` Evidence Gallery and Decision Register.
- Added project/package/type evidence filters, selected evidence inspection,
  screenshot metadata rendering, and focused evidence screenshots.
- Added decision status filtering for pending versus approved founder records.

## v0.3.4 - 2026-07-30

- Implemented `DCC-004` as a local Codex Operator Lane.
- Added structured operator responses with current state, evidence, blocker,
  next safe action, command preview, and unsafe-action refusal.
- Added local approval capture into the Decision Register and operator-thread
  JSON export without external Multica/GitHub mutation.

## v0.3.3 - 2026-07-30

- Implemented `DCC-003` as a local Director Idea Inbox and Planning Launcher.
- Added planning package preview, local draft save, and JSON export without
  external Multica/GitHub mutation.
- Added tests proving raw ideas can only produce planning-package previews, not
  implementation starts.

## v0.3.2 - 2026-07-30

- Implemented `DCC-002` as a read-only Director Control Center dashboard.
- Added a local static server, dashboard screenshot capture script, and tests
  that enforce fixture-backed read-only behavior.
- Added desktop and mobile screenshot capture support for dashboard evidence.

## v0.3.1 - 2026-07-30

- Implemented `DCC-001` Director Control Center data contracts.
- Added JSON Schema, sample project-state fixture, contract validator, and
  Node tests.
- Modeled exact-head approval as external review evidence and terminal-status
  reconciliation as first-class control-center data.

## v0.3.0 - 2026-07-30

- Added the Director Control Center product plan.
- Added the Codex Operator contract for communicating with Multica agents
  through a founder-facing control surface.
- Added feature modules for programme control, package generation, evidence,
  drift detection, decisions, screenshots, release train, and autopilot
  guardrails.
- Added a six-package implementation roadmap for building the control center
  safely.

## v0.2.3 - 2026-07-30

- Added terminal-status discipline for planning, audit, review, and
  comment-only revision tasks.
- Added controller reconciliation guidance for completed runs left in
  `in_review`.
- Added validation guard for staged pipelines blocked by stale `in_review`
  statuses.

## v0.2.2 - 2026-07-30

- Added the external exact-head approval rule.
- Documented that final PR head approval belongs in Multica/GitHub reviewer
  evidence, not in an in-repo self-hash ledger line.
- Added a validation guard for SHA-only evidence ledger remediation loops.

## v0.2.1 - 2026-07-30

- Added the standard Sam Local agent roster.
- Documented role-based routing: Claude frontend/UI build, Codex review,
  Codex backend/security/automation, and Claude review for Codex-authored work.
- Documented baseline governance skills and role-specific skill assignments.

## v0.2.0 - 2026-07-30

- Added Planning Council workflow for turning ideas into implementation-ready
  product documents.
- Added deliberation rules so agents critique, push back, and record
  disagreements instead of rubber-stamping.
- Added old-project audit workflow for analysing existing repositories before
  rebuilds or improvements.
- Added reusable planning templates for product brief, research, feature specs,
  security review, technical architecture, roadmap, and approval decision.

## v0.1.0 - 2026-07-29

- Initial documentation repository.
- Added macOS, Linux, and Windows setup guides.
- Added GitHub App, Multica, validation, and agent workflow guides.
- Added basic prerequisite check scripts for shell and PowerShell.
