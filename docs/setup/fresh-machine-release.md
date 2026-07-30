# Fresh Machine Release Guide

This guide is the release baseline for setting up mylittlehub on a new Mac,
Linux machine, or Windows PC.

Use it when you want to prove that a new computer can run the autonomous agency
setup without relying on old local state.

## Release Baseline

- Repository: `https://github.com/LordWech/mylittlehub`
- Current baseline: `v0.3.12`
- Local verifier: `npm run verify`
- Clean checkout verifier: `npm run verify:clean`
- External readiness verifier: `npm run verify:external`

## New Computer Path

1. Install the OS prerequisites:
   - [macOS](../os/macos.md)
   - [Linux](../os/linux.md)
   - [Windows](../os/windows.md)
2. Sign in to GitHub Desktop or Git CLI.
3. Authenticate the GitHub CLI:

   ```bash
   gh auth login
   gh auth status
   ```

4. Clone mylittlehub:

   ```bash
   git clone https://github.com/LordWech/mylittlehub.git
   cd mylittlehub
   ```

5. Run the prerequisite checker:

   macOS/Linux:

   ```bash
   ./scripts/check-prereqs.sh
   ```

   Windows PowerShell:

   ```powershell
   .\scripts\check-prereqs.ps1
   ```

6. Verify the checkout:

   ```bash
   npm run verify
   ```

7. Start the Director Control Center:

   ```bash
   npm run dev:director
   ```

   Open `http://127.0.0.1:4173/`.

8. Configure the external systems only after local verification is green:
   - [GitHub App Setup](github-app.md)
   - [Multica Setup](multica.md)
   - [Agent Roster](agent-roster.md)
   - [Agent Workflow](agent-workflow.md)

9. Run the external readiness check:

   ```bash
   npm run verify:external
   ```

10. Run a tiny PR/webhook drill before real project work:
    - create a small documentation branch
    - open a draft PR
    - confirm GitHub Actions passes
    - confirm Multica links the PR to the issue
    - confirm the Multica PR card shows the check result
    - merge only after exact-head verification

## Clean Checkout Proof

From an existing mylittlehub checkout, run:

```bash
npm run verify:clean
```

This creates a temporary clone of the current repository and runs
`npm run verify` inside that clone. It is useful before publishing a new setup
baseline because it catches missing files, stale scripts, and hidden reliance on
the current working directory.

## Expected Results

`npm run verify` should end with:

```text
verify-local-setup: ready
```

`npm run verify:clean` should end with:

```text
verify-clean-checkout: ready
```

`npm run verify:external` may show one warning when normal `gh` authentication
cannot inspect GitHub App installation records. That is acceptable only if the
tiny PR/webhook drill proves that the GitHub App webhook and Multica PR snapshot
path work.

## Release Checklist

Before calling a setup version ready:

```bash
npm run verify
npm run verify:clean
npm run verify:external
git diff --check
```

Capture Director Control Center screenshots when Chrome or Chromium is
available:

```bash
npm run capture:director
```

Then publish the change through a PR with:

- passing GitHub Actions
- Multica issue evidence
- PR linked to the issue
- exact-head merge

## Do Not Automate These Steps Silently

Keep these explicit because they affect accounts, credentials, costs, or public
access:

- creating or installing a GitHub App
- changing GitHub App permissions
- adding private keys or webhook secrets
- making a repository public
- connecting a Cloudflare tunnel or domain
- changing billing or spending settings
- installing agents into a workspace
- granting agents repository access

Scripts can check these steps, but the user should approve them directly.
