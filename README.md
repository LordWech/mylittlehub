# mylittlehub

Versioned setup guide for creating a small autonomous software agency on a new
computer.

The goal is to help a user set up a repeatable environment where:

- GitHub stores the source of truth.
- Multica tracks projects, issues, agents, PRs, and evidence.
- Claude can build assigned packages.
- Codex can review, verify, secure, and release.
- CI checks and screenshots provide visible evidence.

This repository is documentation-first. Scripts are helpers, not magic
installers. Every account-changing or credential step is intentionally explicit.

## Current Version

`v0.3.18`

## Start Here

1. Read [Quick Start](docs/QUICK-START.md).
2. Follow the [new-machine runbook](docs/RUNBOOK.md).
3. Follow the OS guide:
   - [macOS](docs/os/macos.md)
   - [Linux](docs/os/linux.md)
   - [Windows](docs/os/windows.md)
4. Configure GitHub and Multica:
   - [GitHub App Setup](docs/setup/github-app.md)
   - [Multica Setup](docs/setup/multica.md)
   - [Sam Local Agent Roster](docs/setup/agent-roster.md)
   - [Fresh Machine Release Guide](docs/setup/fresh-machine-release.md)
5. Validate the setup:
   - [Validation Checklist](docs/setup/validation.md)
6. Plan a product before build:
   - [Planning Council](docs/planning/planning-council.md)
   - [Idea To Product Plan](docs/planning/idea-to-product-plan.md)
   - [Old Project Audit](docs/planning/old-project-audit.md)
7. Review the Director Control Center plan:
   - [Director Control Center](docs/director/README.md)
   - [Codex Operator Contract](docs/director/codex-operator-contract.md)
   - [Implementation Roadmap](docs/director/implementation-roadmap.md)
8. Review future improvements in [Roadmap](ROADMAP.md).

## Local Verification

From a fresh checkout:

```bash
npm run verify
```

For visual evidence:

```bash
npm run capture:director
```

For read-only GitHub/Multica readiness checks:

```bash
npm run verify:external
```

For a temporary clone proof:

```bash
npm run verify:clean
```

## Default Agent Model

- Claude Frontend Builder: frontend/UI build packages.
- Codex Implementation Reviewer: review, tests, security, and evidence for
  Claude-authored work.
- Codex Backend Engineer: backend, security, automation, and infrastructure
  build packages.
- Codex Release Engineer: final exact-head verification and merge.
- Planning Council: product, design, technical, security, research, and
  contrarian agents that turn ideas into approved build plans.

The builder must not review its own work.

## Repository Layout

```text
docs/
  QUICK-START.md
  os/
    macos.md
    linux.md
    windows.md
  setup/
    github-app.md
    multica.md
    agent-roster.md
    validation.md
    agent-workflow.md
  director/
    README.md
    product-spec.md
    codex-operator-contract.md
    feature-modules.md
    contracts.md
    implementation-roadmap.md
  planning/
    planning-council.md
    deliberation-protocol.md
    idea-to-product-plan.md
    old-project-audit.md
  templates/
    planning/
      PROJECT-PLAN.md
      PRODUCT-BRIEF.md
      RESEARCH-NOTES.md
      FEATURE-SPEC.md
      SECURITY-RISK-REVIEW.md
      TECHNICAL-ARCHITECTURE.md
      IMPLEMENTATION-ROADMAP.md
      APPROVAL-DECISION.md
scripts/
  verify-local-setup.mjs
  verify-external-readiness.mjs
  validate-director-contracts.mjs
  build-director-live-state.mjs
  serve-director-dashboard.mjs
  capture-director-dashboard.mjs
  check-prereqs.sh
  check-prereqs.ps1
app/
  director-dashboard/
    index.html
    styles.css
    app.js
schemas/
  director-control-center.schema.json
fixtures/
  director/
    sample-project-state.json
test/
  director-contracts.test.mjs
  director-dashboard.test.mjs
.github/
  workflows/
    verify.yml
VERSION
CHANGELOG.md
ROADMAP.md
```
