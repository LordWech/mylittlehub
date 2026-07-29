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
8. Create a small validation repository.
9. Open a test issue from a written package.
10. Confirm PR link, CI checks, review routing, screenshots, and release closeout.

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

macOS/Linux:

```bash
./scripts/check-prereqs.sh
```

Windows PowerShell:

```powershell
.\scripts\check-prereqs.ps1
```

