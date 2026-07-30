# Director Control Center Implementation Roadmap

No app code is authorised by this roadmap alone. Each package must be accepted
before build work starts.

## Package DCC-001 - Product Model And Data Contracts

Goal: define the structured objects used by the Director Control Center.

Scope:

- project model
- package model
- agent model
- evidence model
- decision model
- blocker model
- exact-head approval model
- terminal-status reconciliation model

Acceptance criteria:

- [x] Type/interface definitions exist as JSON Schema.
- [x] Example JSON fixtures exist.
- [x] Evidence objects distinguish GitHub, Multica, local command, screenshot,
  and founder decision evidence.
- [x] Exact-head approval is external evidence, not an in-repo self-hash.
- [x] Contract validation can be run locally with `npm run validate:contracts`
  and `npm test`.

## Package DCC-002 - Read-Only Project Dashboard

Goal: show live project and package status without mutating anything.

Scope:

- project list
- package/stage list
- agent assignment display
- blocker list
- PR/CI status display
- evidence links

Acceptance criteria:

- [x] Dashboard can load from static fixtures first.
- [x] No mutation actions exist.
- [x] Empty/error/loading states are defined.
- [x] Mobile and desktop screenshots are captured with `npm run capture:director`.

## Package DCC-003 - Director Idea Inbox And Planning Launcher

Goal: let the founder submit an idea and create a planning package.

Scope:

- idea form
- target project selector
- uploaded/linked context references
- Planning Council package preview
- explicit "create planning package" action

Acceptance criteria:

- [x] Idea can be saved as structured data.
- [x] Package preview includes scope, out-of-scope, agents, and acceptance criteria.
- [x] Starting planning requires explicit confirmation.
- [x] No implementation package can be started from a raw idea.

## Package DCC-004 - Codex Operator Lane

Goal: add a structured command lane where the founder talks to Codex Operator.

Scope:

- operator message thread
- allowed request types
- status summaries
- approval prompts
- blocked-action explanations

Acceptance criteria:

- [x] Operator responses include current state, evidence, blocker, and next safe
  action.
- [x] Unsafe actions are refused with a clear reason.
- [x] Founder approvals are written to the Decision Register.

## Package DCC-005 - Evidence Gallery And Decision Register

Goal: make evidence and founder decisions easy to inspect.

Scope:

- screenshot gallery
- command/CI evidence summaries
- review decisions
- release notes
- founder decisions

Acceptance criteria:

- [x] Evidence can be filtered by project, package, and type.
- [x] Every decision records date, options, selected path, and effect.
- [x] Screenshots render with viewport/browser metadata.

## Package DCC-006 - Guardrail Automation

Goal: surface workflow risks before they break unattended work.

Scope:

- terminal-status warnings
- same-runtime review warnings
- stale PR head warnings
- missing CI warning
- missing screenshot evidence warning
- founder-decision blocker warning

Acceptance criteria:

- [x] Guardrails are shown before release actions.
- [x] Warnings identify the exact issue/package and recommended fix.
- [x] Autopilot cannot advance through hard stop gates.

## Recommended Build Order

1. DCC-001
2. DCC-002
3. DCC-003
4. DCC-004
5. DCC-005
6. DCC-006

This order keeps the first app read-only, then adds controlled action, then
adds Codex operator communication and guardrails.
