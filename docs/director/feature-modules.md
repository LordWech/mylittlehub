# Director Control Center Feature Modules

## 1. Programme Control Center

Purpose: show the whole software company state.

Core data:

- projects
- packages
- stages
- agents
- issues
- PRs
- CI checks
- blockers
- release state

MVP views:

- project list
- active package list
- blocker list
- "next safe action" panel

## 2. Package Generator

Purpose: convert approved plans into implementation packages.

Inputs:

- product brief
- technical architecture
- security/privacy review
- UX notes
- implementation roadmap
- founder decisions

Outputs:

- package scope
- out-of-scope list
- acceptance criteria
- required agents
- required tests
- required screenshots/evidence
- review routing

## 3. Agent Role Contracts

Purpose: make agent boundaries enforceable.

Examples:

- Product agents do not write code.
- Builders do not review their own work.
- Reviewers do not make builder-owned fixes.
- Release Engineer cannot merge without approved exact head.
- Controller cannot skip unresolved founder decisions.

## 4. Evidence Engine

Purpose: convert loose comments into structured evidence.

Evidence fields:

- files inspected
- commands run
- command result
- screenshots
- CI links
- reviewed PR head
- reviewer runtime
- decision
- blockers
- risks
- founder decisions

## 5. Dependency Graph

Purpose: activate only safe next work.

Rules:

- blocked dependencies stop downstream packages
- failed review returns to builder
- new commit invalidates prior exact-head approval
- founder decision gates block implementation
- release waits for review and CI evidence

## 6. Continuous Planning Council

Purpose: turn ideas and old projects into approval-ready plans.

Inputs:

- rough ideas
- old repos
- screenshots
- competitor references
- product problems

Outputs:

- product direction
- conflict map
- technical architecture
- UX/security review
- implementation roadmap
- approval questions

## 7. Drift Detector

Purpose: catch mismatch between docs, code, PRs, and evidence.

Drift examples:

- old roadmap contradicts current plan
- code changes outside package scope
- PR head changed after review
- issue says done but evidence is missing
- completed run left in `in_review`
- screenshot claim exists but no screenshot artifact

## 8. Agent Performance Memory

Purpose: improve routing over time.

Track:

- overbuild tendencies
- weak review tendencies
- terminal-status mistakes
- missing screenshot evidence
- strong planning performance
- strong implementation performance

## 9. Screenshot And Demo Evidence

Purpose: let the founder inspect visual progress.

MVP evidence:

- desktop screenshot
- mobile screenshot
- key workflow screenshot
- screenshot path or attachment
- viewport and browser metadata

## 10. Release Train

Purpose: make shipping predictable.

Stages:

```text
planned -> package ready -> build complete -> review complete
  -> QA complete -> release candidate -> merged -> verified
```

## 11. Founder Decision Register

Purpose: make approvals durable.

Every decision records:

- date
- project
- decision
- options considered
- reason
- owner
- effect on packages

## 12. Autopilot With Guardrails

Purpose: continue approved work without constant prompts.

Allowed:

- activate dependency-ready packages
- route routine fixes
- rerun failed checks
- reconcile terminal statuses

Blocked without founder approval:

- deployment
- deletion
- cost/account changes
- credential changes
- material product direction changes
- privacy/security posture changes
