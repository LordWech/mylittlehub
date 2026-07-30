# Sam Local Agent Roster

This is the recommended baseline roster for a reusable Multica software agency
workspace. Keep the workspace stable and create Multica projects for individual
apps, drills, or client products.

## Naming Standard

Use:

```text
<Runtime> <Function> <Role>
```

Examples:

- `Claude Frontend Builder`
- `Codex Implementation Reviewer`
- `Codex Security & Privacy Reviewer`

## Controller

`Sam Local Agency Controller`

- Sam communicates with this agent first.
- It creates or updates planning packages.
- It assigns work by role and runtime.
- It checks active runs before handoff to avoid duplicate triggers.
- It enforces exact-head review, cross-runtime review, and terminal status
  rules.

## Planning Council

Use this group when work starts from an idea, old project, sketch, screenshot,
or loose feature request.

| Agent | Runtime | Purpose |
|---|---|---|
| `Claude Product Strategist` | Claude | Product goals, scope, priorities, risks, and approval-ready product direction. |
| `Claude UX Researcher` | Claude | Users, jobs, workflow assumptions, edge cases, and UX risks. |
| `Claude Market Research Analyst` | Claude | Competitors, positioning, user expectations, pricing signals, and validation risks. |
| `Codex Technical Architect` | Codex | Architecture options, feasibility, data model, integrations, and build sequencing. |
| `Codex Security & Privacy Reviewer` | Codex | Sensitive data, auth, authorization, privacy, abuse cases, and security blockers. |
| `Claude Contrarian Reviewer` | Claude | Challenges weak agreement, overbuilding, hidden costs, and unclear value. |
| `Codex Implementation Planner` | Codex | Converts approved direction into bounded packages, gates, dependencies, and review routing. |

Planning agents do not write implementation code. They deliberate, challenge
each other, and produce documents for founder approval.

## Implementation Roles

| Agent | Runtime | Default Work |
|---|---|---|
| `Claude Frontend Builder` | Claude | Frontend, UI, product experience, screenshots, and visual polish. |
| `Codex Backend Engineer` | Codex | Backend, APIs, data, infra, automation, and security-sensitive implementation. |
| `Codex QA Automation Engineer` | Codex | Test strategy, automated checks, regression evidence, and coverage gaps. |
| `Codex Implementation Reviewer` | Codex | Independent review of Claude-authored implementation. |
| `Claude Principal Reviewer` | Claude | Independent review of Codex-authored implementation. |
| `Claude Security Reviewer` | Claude | Security review for Codex-authored backend or infrastructure work. |
| `Codex Release Engineer` | Codex | Final exact-head verification and merge/release evidence. |

## Routing Rules

- Frontend/UI packages default to `Claude Frontend Builder`.
- Claude-authored work is reviewed by `Codex Implementation Reviewer`.
- Backend/security/infra packages default to a Codex builder.
- Codex-authored work is reviewed by a Claude reviewer.
- Same-runtime review is invalid.
- A review is valid only for the exact PR head SHA reviewed.
- If a branch changes after approval, the new head needs another check.
- Exact-head approval must be recorded externally by the reviewer in
  Multica/GitHub review evidence. Do not make an in-repo evidence ledger contain
  the final current PR head SHA as a merge gate.
- SHA-only ledger update loops are workflow defects, not normal builder fixes.
- Planning, audit, review, and comment-only revision tasks must close as `done`
  after final evidence is posted unless they are explicitly waiting on another
  reviewer or founder decision.
- The controller must reconcile completed runs left in `in_review` before stage
  promotion; that is a workflow recovery action, not implementation.
- Reviewers must not accept work only because another agent reviewed it.
- Builders revise and resubmit until the package meets the brief and evidence
  is credible.

## Baseline Skills

Assign these governance skills to all delivery-critical agents:

- `Adversarial Quality Loop`
- `Cross-Runtime Review Gate`
- `Duplicate Trigger Control`
- `Latest Head Approval Gate`
- `Role Routing Lock`
- `Sam Local Delivery Protocol`

Then add role-specific skills:

| Role | Extra Skills |
|---|---|
| Frontend builder | `react-nextjs-development`, `Product Design & UX Strategy`, `Design System Stewardship`, `Interaction & Accessibility Review` |
| Implementation reviewer | `code-review`, `security-audit`, `istqb-test-analyst`, `github-automation-v2` |
| Technical architect | `code-review`, `security-audit`, `github-automation-v2` |
| Security/privacy reviewer | `security-audit`, `code-review` |
| Implementation planner | `github-automation-v2`, `istqb-test-analyst`, `code-review` |
| Market/product/UX agents | `Product Design & UX Strategy` where relevant |

## Current Sam Local Baseline

As of v0.3.0, the `Sam Local` workspace uses this role-based default:

- Claude builds frontend/UI.
- Codex reviews Claude implementation.
- Codex owns backend, security, automation, and release gates.
- Claude reviews Codex-authored implementation.
- Planning Council runs before build work when the idea is not already
  implementation-ready.
