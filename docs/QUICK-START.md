# Quick Start

This guide gets a new computer ready for autonomous software-development
projects.

## What You Need

- A GitHub account.
- GitHub Desktop or Git CLI.
- Node.js LTS.
- A code editor.
- Multica desktop or self-hosted Multica.
- Claude Code for build agents.
- Codex for review/release agents.
- A stable public Multica webhook URL.

## Recommended Order

1. Install OS prerequisites.
2. Sign in to GitHub.
3. Create or install the Multica GitHub App.
4. Configure Multica environment variables.
5. Create a Multica workspace.
6. Map the workspace to the GitHub App installation.
7. Create agents and assign separate runtimes.
8. Use the Planning Council to turn ideas into approved product documents.
9. Create build packages only after planning approval.
10. Create a small validation repository.
11. Open a test issue from a written package.
12. Confirm PR link, CI checks, review routing, screenshots, and release closeout.
13. For a founder-facing operating surface, read
    [Director Control Center](director/README.md).

For a complete fresh-machine path, use the [runbook](RUNBOOK.md).
For a release-style new-computer baseline, use the
[Fresh Machine Release Guide](setup/fresh-machine-release.md).

## Planning Before Build

Use [Planning Council](planning/planning-council.md) before agents write code.

The planning phase accepts:

- rough founder ideas
- screenshots or sketches
- old repositories
- competitor links
- notes and documents
- product problems that need exploration

The output should be an approved product plan and implementation roadmap. Only
then should builder agents receive implementation packages.

## Director Control Center

The Director Control Center is the planned founder interface for using Codex as
an operator over Multica, GitHub, evidence, screenshots, and agent workflows.

Start with [Director Control Center](director/README.md) when you want a
dashboard/chat surface instead of controlling the agency through CLI commands.

## Success Criteria

The setup is ready when a disposable project can complete this flow:

- Builder creates a PR from a package file.
- Multica links the PR to the issue.
- GitHub Actions checks appear in the Multica PR card.
- Reviewer can reject a bad build and route it back.
- Builder fixes the same PR branch.
- Reviewer approves the exact new head SHA.
- Release Engineer merges with a head-SHA guard.
- Issue ends as `done` with evidence.

## Fast Local Check

Repo checkout:

```bash
npm run verify
```

External readiness:

```bash
npm run verify:external
```

macOS/Linux:

```bash
./scripts/check-prereqs.sh
```

Windows PowerShell:

```powershell
.\scripts\check-prereqs.ps1
```

Temporary clone proof:

```bash
npm run verify:clean
```
