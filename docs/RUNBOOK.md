# mylittlehub Runbook

This is the repeatable setup path for a new computer or a fresh clone.

Use this runbook when you want to confirm that mylittlehub is ready before
connecting real project work to Multica, GitHub, Claude, or Codex.

## What This Repo Does

mylittlehub is a setup and control-center starter for a small autonomous
software-development agency.

It documents and verifies:

- GitHub as the code, branch, PR, CI, and release system.
- Multica as the workspace, issue, agent, status, and evidence system.
- Claude as the preferred frontend/UI builder when selected.
- Codex as the reviewer, security/backend specialist, release checker, and
  Director Control Center operator.
- Screenshot, test, CI, review, and decision evidence before release.

The current dashboard is local and read-only. It does not mutate GitHub,
Multica, CI, deployment, or cloud accounts.

## Fresh Machine Setup

1. Install the OS prerequisites from the matching guide:
   - [macOS](os/macos.md)
   - [Linux](os/linux.md)
   - [Windows](os/windows.md)
2. Clone the repo:

   ```bash
   git clone https://github.com/LordWech/mylittlehub.git
   cd mylittlehub
   ```

3. Check command-line prerequisites:

   macOS/Linux:

   ```bash
   ./scripts/check-prereqs.sh
   ```

   Windows PowerShell:

   ```powershell
   .\scripts\check-prereqs.ps1
   ```

4. Verify the local checkout:

   ```bash
   npm run verify
   ```

5. Check external readiness without changing accounts:

   ```bash
   npm run verify:external
   ```

   This checks GitHub CLI authentication, repository visibility, GitHub App
   installation visibility, GitHub Actions workflow visibility, required
   Multica environment key presence, and the configured Multica URL.

6. Preview the Director Control Center:

   ```bash
   npm run dev:director
   ```

   Open `http://127.0.0.1:4173/`.

   Optional live read-only preview:

   ```bash
   DIRECTOR_LIVE_READONLY=1 \
   DIRECTOR_MULTICA_WORKSPACE_ID=<workspace-id> \
   DIRECTOR_MULTICA_PROJECT_ID=<project-id> \
   DIRECTOR_GITHUB_REPOSITORY=<owner/repo> \
   npm run dev:director
   ```

   Live preview reads Multica and GitHub status only. If either system is
   unavailable, the local dashboard falls back to the committed fixture.

   You can also start the normal server and request live mode from the browser:

   ```bash
   npm run dev:director
   ```

   Open `http://127.0.0.1:4173/?live=1`. This reads Multica projects, agents,
   issues, comments, run history, and GitHub PR/check/review status without
   creating or changing anything.

7. Expose the Director dashboard through Cloudflare Tunnel when remote access is
   needed:

   ```bash
   DIRECTOR_BASIC_AUTH=director:change-this-password \
   DIRECTOR_LIVE_READONLY=1 \
   DIRECTOR_MULTICA_WORKSPACE_ID=<workspace-id> \
   DIRECTOR_MULTICA_PROJECT_ID=<project-id> \
   DIRECTOR_GITHUB_REPOSITORY=<owner/repo> \
   PORT=4192 \
   npm run dev:director
   ```

   The tunnel hostname should route to `http://localhost:4192`. Keep Basic Auth
   enabled unless Cloudflare Access is configured for the hostname.

8. Capture visual evidence when Chrome or Chromium is installed:

   ```bash
   npm run capture:director
   ```

   Screenshots are written to `evidence/director-dashboard/`.

9. Prove the setup from a temporary clone:

   ```bash
   npm run verify:clean
   ```

   This catches missing committed files and hidden reliance on the current
   working directory before a setup baseline is published.

## Expected Verification Output

`npm run verify` should end with:

```text
verify-local-setup: ready
```

It checks that required files exist, versions agree, the Director Control
Center fixture satisfies the schema, and the Node test suite passes.

GitHub Actions also runs the contract validation and Node test suite on pushes
to `main` and pull requests.

## External Setup Checklist

Use these guides after the local checkout is healthy:

- [GitHub App Setup](setup/github-app.md)
- [Multica Setup](setup/multica.md)
- [Agent Roster](setup/agent-roster.md)
- [Agent Workflow](setup/agent-workflow.md)
- [Validation Checklist](setup/validation.md)
- [Fresh Machine Release Guide](setup/fresh-machine-release.md)

Do external/account-changing setup explicitly. Do not hide GitHub App,
repository permission, webhook, token, or cloud configuration changes inside an
installer.

## First Project Drill

For a new agency test, start with one disposable project:

1. Create or choose one Multica workspace.
2. Create one project inside that workspace.
3. Commit a planning package to GitHub.
4. Assign build to the configured builder runtime.
5. Assign review to a different runtime.
6. Require CI and screenshot evidence before approval.
7. Require exact-head approval before release.
8. Close the issue only after PR, CI, screenshots, review, release, and terminal
   status evidence are visible.

The system is not ready for a real project until this full drill works.

## Tiny PR/Webhook Drill

Use this drill after GitHub, CI, Multica, and the GitHub App are configured.

1. Create a tiny documentation-only branch.
2. Open a draft PR.
3. Confirm GitHub Actions starts and reports a check result.
4. Confirm the PR or webhook event appears in Multica.
5. Confirm the Multica issue/project links to the PR or records the incoming
   event.
6. Close or merge the PR only after the event path is proven.

This drill proves the control plane before assigning real implementation work
to agents.

## Troubleshooting

If `gh auth status` fails, run `gh auth login` and choose the GitHub account
that owns or can access the target repositories.

If Chrome is missing, install Google Chrome or Chromium, then rerun
`npm run capture:director`.

If a PR appears in GitHub but not Multica, confirm the GitHub App is installed
on the repository, webhook delivery is successful, pull request events are
enabled, and the Multica workspace is mapped to the correct installation ID.

If CI checks do not appear, confirm the repository has a workflow file and the
GitHub App has Checks and Commit statuses permissions.

If a PR is linked to a Multica issue but shows `checks_total: 0`, compare three
pieces of evidence before proceeding:

- GitHub PR check rollup shows a completed check.
- GitHub App webhook delivery for `check_suite/completed` returned `202`.
- The `check_suite` delivery payload includes the PR number and head SHA.

If all three are true, treat the gap as a Multica PR snapshot hydration problem,
not as a GitHub Actions problem.

If Multica backend logs show `github installation token: unexpected status 404`,
check for a stale workspace-to-installation mapping. A workspace can keep an old
GitHub App installation ID after a new app or installation is added. Reconnect
the workspace to the active GitHub App installation, then rerun the PR check so
GitHub sends a fresh `check_suite` event.

If GitHub Actions creates a failed run with no step logs, inspect the run
annotation. GitHub may block jobs before runner startup when account payments
have failed or the account spending limit needs to be increased. That is an
account/billing issue, not a repository test failure.

Keep local env and GitHub App manifest files owner-only:

```bash
chmod 600 ~/.multica/server/.env
chmod 600 ~/.multica/github-app-*-result.json
```

If agents accept each other's reviews without critique, stop the project and
fix the package instructions. A review must contain evidence, objections where
needed, and exact-head approval only after the current branch head is verified.

If a completed agent issue stays in `in_review`, record a terminal-status
reconciliation in Multica and update the agent instructions so completion moves
to a terminal status.

## Release Discipline

Before publishing a new mylittlehub version:

```bash
npm run verify
npm run verify:clean
npm run verify:external
npm run capture:director
git diff --check
```

Then commit, push, and tag the version if the release should be preserved as a
formal setup baseline.
