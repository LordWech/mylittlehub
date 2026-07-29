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

`v0.1.0`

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

## Default Agent Model

- Claude Builder: frontend/UI build packages.
- Codex Reviewer: review, tests, security, backend, and release gates.
- Codex Release Engineer: final exact-head verification and merge.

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
scripts/
  check-prereqs.sh
  check-prereqs.ps1
VERSION
CHANGELOG.md
```

