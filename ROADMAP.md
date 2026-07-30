# Roadmap

## Planned Improvements

These items were agreed as useful future improvements after the initial setup
validation work.

### 0. Director Control Center

Build the founder-facing surface for operating the agency with Codex as the
operator.

First packages:

- product/data contracts
- read-only project dashboard
- idea inbox and Planning Council launcher
- Codex Operator lane
- evidence gallery and decision register
- guardrail automation

See `docs/director/`.

### 1. One-Command Health Check

Status: partially complete in `v0.3.8` through `npm run verify` and
`npm run verify:external`. Deep Multica workspace mapping and webhook-delivery
diagnostics remain planned.

Create a single command that checks:

- GitHub authentication
- Docker availability
- Multica environment variables
- webhook reachability
- workspace-to-installation mapping
- GitHub App installation and permissions
- PR/check snapshot readiness

Output should be clear:

- `ready`
- `needs attention`
- exact missing step

### 2. Project Starter Command

Create a guided starter that generates:

- repository structure
- agent operating rules
- package template
- CI workflow
- screenshot/evidence folder
- validation checklist

### 3. Multica Workspace Bootstrap Guide

Document a repeatable workspace setup:

- workspace creation
- project creation
- agent creation
- runtime assignment
- GitHub installation mapping
- first validation issue

### 4. Package Templates

Add templates for:

- frontend build package
- backend/API package
- review package
- release package
- bugfix package
- documentation package

### 5. Evidence Dashboard Format

Create a standard evidence format for:

- PRs
- screenshots
- tests
- review decisions
- release status
- setup anomalies

### 6. CI Templates

Add ready-made workflows for:

- React/Vite
- Next.js
- Node API
- docs-only repositories
- Playwright screenshot checks

### 7. Troubleshooting Guide

Document fixes for:

- revoked OAuth token
- stale Cloudflare tunnel URL
- missing GitHub App permissions
- missing workspace installation mapping
- PR appears in GitHub but not Multica
- `checks_total` is `0`
- same GitHub account cannot formally review its own PR
