# Director Control Center Product Spec

## Product Position

The Director Control Center is a founder cockpit for a small agent-based
software company. It helps the founder communicate with Codex, Multica agents,
and GitHub without needing to manually type CLI commands for every routine
handoff.

## Target User

Primary user: a solo founder/director who understands the product vision but
does not want to personally manage every technical task, PR, review, and
evidence gate.

Secondary users later:

- technical lead
- project manager
- agency operations assistant
- client observer

## Jobs To Be Done

- Capture a rough idea and turn it into a planning workflow.
- See what each agent is doing without reading raw logs first.
- Approve product direction, package scope, and founder decisions.
- Detect when work is blocked and why.
- Inspect screenshots and evidence before accepting progress.
- Ensure builders, reviewers, and release agents follow role contracts.
- Continue approved work without constant "proceed" prompts.

## User-Facing Areas

### Idea Inbox

Founder enters:

- rough product idea
- old repo URL
- screenshot/design inspiration
- feature request
- problem statement

Codex Operator converts this into a Planning Council package.

### Director Chat

Founder communicates with Codex Operator in a structured command lane.

Example requests:

- "Start planning for this idea."
- "Ask the UX team to challenge the flow."
- "Why is Package 003 blocked?"
- "Show me the latest screenshots."
- "Approve Package 001 only."
- "Pause implementation until I decide storage."

### Programme Control Center

Shows all projects and packages:

- current stage
- assigned agents
- linked Multica issue
- linked GitHub PR
- CI status
- review decision
- exact approved head
- release status
- blockers

### Planning Room

Shows Planning Council work:

- product strategy
- UX research
- technical architecture
- security/privacy review
- contrarian review
- integrated plan
- cross-runtime final review

### Package Board

Shows implementation package flow:

```text
planned -> ready -> building -> review -> revise -> release -> done
```

Each package card shows:

- package owner
- builder runtime
- reviewer runtime
- branch
- PR
- required tests
- required evidence
- next safe action

### Evidence Gallery

Shows:

- screenshots
- PR summaries
- CI links
- command evidence
- review comments
- release notes
- known limitations

### Founder Decision Register

Stores durable decisions:

- product direction
- MVP scope
- framework
- rebuild vs repair
- privacy/storage posture
- launch readiness
- deployment choice

Agents must read relevant decisions before planning or building.

## Non-Goals

- Do not replace Multica's agent execution board.
- Do not replace GitHub PRs or CI.
- Do not silently merge, deploy, delete, spend money, or change account settings.
- Do not turn every founder message into implementation work.
- Do not allow same-runtime self-review.

## Success Criteria

The first useful version succeeds when the founder can:

1. Submit an idea from the Director Control Center.
2. Start a Planning Council package.
3. See all agent findings and disagreements.
4. Approve or request changes to the plan.
5. Start Package 001 after approval.
6. Inspect linked PR, CI, screenshots, and review evidence.
7. See exact-head approval and release status.
8. Close the package without using CLI commands directly.
