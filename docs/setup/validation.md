# Validation Checklist

Run this checklist after setting up a new computer or workspace.

## Machine Prerequisites

- Git installed.
- GitHub CLI installed and authenticated.
- Node.js and npm installed.
- Docker installed if Multica needs Docker.
- Multica opens locally.
- Claude and Codex can access their runtimes.

## GitHub App

- Active GitHub App installed on target repository.
- Webhook URL is stable.
- Pull request and Check suite events are enabled.
- Repository permissions include Metadata, Pull requests, Contents, Checks, and
  Commit statuses.
- Installed app accepted the latest permission changes.

## Multica

- `GITHUB_APP_SLUG` present.
- `GITHUB_WEBHOOK_SECRET` present.
- `GITHUB_APP_ID` present.
- `GITHUB_APP_PRIVATE_KEY` present.
- Backend restarted after env changes.
- Workspace mapped to installation ID.

## Repository

- CI workflow exists before first agent PR.
- GitHub Actions can actually start jobs; a billing/spending-limit block can
  create a failed check before test steps run.
- Package/spec files are committed.
- Agent operating rules are committed.
- `.env` and private keys are ignored.

## End-To-End Proof

The setup is ready when a tiny disposable issue proves:

- builder opens PR
- PR appears on Multica issue
- CI check appears on GitHub and Multica
- if GitHub check/webhook evidence is green but Multica shows `checks_total: 0`,
  record it as a PR snapshot hydration defect and do not treat the setup as
  fully ready
- workspace-to-installation mapping uses the active GitHub App installation;
  stale mappings can link PRs while preventing check hydration
- reviewer rejects one real blocker
- builder fixes and returns same branch
- reviewer approves exact head
- exact-head approval is recorded externally in Multica/GitHub review evidence,
  not by trying to write the final PR head SHA into `EVIDENCE-LEDGER.md`
- release engineer merges exact reviewed SHA
- issue ends as `done`
- planning/audit/review child issues do not remain stuck in `in_review` after
  posting final evidence

## Evidence Loop Guard

The setup is not ready if agents create repeated commits whose only purpose is
to update a ledger SHA to the previous PR head. That is a workflow-template
defect. Fix the rule so the repo records implementation evidence while the
reviewer records final exact-head approval externally.

## Terminal Status Guard

The setup is not ready for unattended work if a completed agent run leaves a
stage child in `in_review` and the next stage cannot start without a manual
nudge. Fix the agent instructions or controller reconciliation rule before using
the workflow for a real project.
