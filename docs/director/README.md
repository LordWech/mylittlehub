# Director Control Center

The Director Control Center is the founder-facing command surface for running a
small AI software agency from idea to shipped software.

It does not replace Codex. It gives Codex a structured director/operator lane:

```text
Founder
  -> Director Control Center
  -> Codex Operator
  -> Multica Controller and Agents
  -> GitHub PRs, CI, screenshots, evidence
```

## Purpose

The control center should let a non-technical founder:

- submit ideas
- start Planning Council workflows
- inspect plans, disagreements, blockers, evidence, screenshots, and PRs
- approve or request changes
- trigger approved packages
- watch agents build, review, and release
- preserve founder decisions as durable project memory

## Core Principle

The UI must not become a second source of truth.

- GitHub owns source code, branches, PRs, CI, and releases.
- Multica owns issues, agents, execution state, comments, and evidence.
- The Director Control Center reads and orchestrates those systems.
- Codex acts as the operator that turns founder intent into bounded Multica and
  GitHub actions.

## MVP Scope

The MVP is a director workflow product, not a general project-management clone.

MVP modules:

1. Idea Inbox
2. Director Chat / Codex Operator lane
3. Programme Control Center
4. Planning Room
5. Package Board
6. Evidence Gallery
7. Founder Decision Register
8. Guardrail Warnings

Deferred:

- autonomous background Codex service
- Slack/Discord/Telegram interface
- billing/client portal
- multi-tenant SaaS hosting
- direct deployment controls
- replacing Multica or GitHub

## Documents

- [Product Spec](product-spec.md)
- [Codex Operator Contract](codex-operator-contract.md)
- [Feature Modules](feature-modules.md)
- [Data Contracts](contracts.md)
- [Implementation Roadmap](implementation-roadmap.md)

## Local Dashboard Preview

Run:

```bash
npm run dev:director
```

Then open `http://127.0.0.1:4173/`.

Capture visual evidence with:

```bash
npm run capture:director
```

This writes programme, Operator Lane, and Idea Inbox screenshots to
`evidence/director-dashboard/`.

## Codex Operator Lane

`DCC-004` adds a local operator lane inside the dashboard. It can:

- classify founder messages as status, planning, approval, general, or unsafe
- produce a structured response with current state, latest evidence, blockers,
  and next safe action
- refuse unsafe requests that skip planning, review, approval, or release gates
- write planning-only approvals to the local Decision Register
- export the operator thread as JSON

It deliberately does not send commands to Multica, GitHub, CI, deployment
systems, or any remote service.

## Idea Inbox Preview

`DCC-003` adds a local planning launcher inside the dashboard. It can:

- capture an idea, target project, user group, problem statement, and context
  references
- preview the Planning Council package that should be reviewed before work
  starts
- save the draft in the browser
- export the preview as JSON for a future Multica/GitHub handoff

It deliberately does not create a branch, PR, Multica issue, release, or
implementation package.
