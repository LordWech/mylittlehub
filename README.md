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

`v0.2.0`

## Start Here

1. Read [Quick Start](docs/QUICK-START.md).
2. Follow the OS guide:
   - [macOS](docs/os/macos.md)
   - [Linux](docs/os/linux.md)
   - [Windows](docs/os/windows.md)
3. Configure GitHub and Multica:
   - [GitHub App Setup](docs/setup/github-app.md)
   - [Multica Setup](docs/setup/multica.md)
4. Validate the setup:
   - [Validation Checklist](docs/setup/validation.md)
5. Plan a product before build:
   - [Planning Council](docs/planning/planning-council.md)
   - [Idea To Product Plan](docs/planning/idea-to-product-plan.md)
   - [Old Project Audit](docs/planning/old-project-audit.md)
6. Review future improvements in [Roadmap](ROADMAP.md).

## Default Agent Model

- Claude Builder: frontend/UI build packages.
- Codex Reviewer: review, tests, security, backend, and release gates.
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
    validation.md
    agent-workflow.md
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
  check-prereqs.sh
  check-prereqs.ps1
VERSION
CHANGELOG.md
ROADMAP.md
```
