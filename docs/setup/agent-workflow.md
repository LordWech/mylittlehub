# Agent Workflow

## Planning Comes First

Use the Planning Council before implementation when the work starts from:

- a rough idea
- an old project
- a screenshot or sketch
- a product direction
- a feature request without detailed acceptance criteria

Planning agents produce approval-ready documents. Builder agents should not
start coding until the founder approves the plan or package.

## Default Roles

Planning Council:

- Claude Product Strategist
- Claude UX Researcher
- Claude Market Research Analyst
- Codex Technical Architect
- Codex Security & Privacy Reviewer
- Claude Contrarian Reviewer
- Codex Implementation Planner

Claude Frontend Builder:

- reads package files
- implements scoped frontend/UI work
- opens draft PRs
- attaches evidence and screenshots
- assigns to Codex Implementation Reviewer

Codex Implementation Reviewer:

- reviews exact PR head SHA
- reruns gates
- checks CI and Multica PR snapshot
- rejects weak or broken work
- routes back to builder
- approves only after evidence is clean

Codex Release Engineer:

- verifies reviewed head SHA
- checks PR state and CI
- reruns release gates when needed
- merges with a head-SHA guard
- posts final evidence

## Review Failure Routing

When review fails:

1. Reviewer comments with the exact blocker.
2. Issue status returns to `todo` or `in_progress`.
3. Issue is assigned back to builder.
4. Metadata records `waiting_on=builder_fix`.
5. Builder fixes the same PR branch.
6. Reviewer checks the new exact head SHA.

The reviewer must not implement builder-owned fixes.

## Merge Guard

Use:

```bash
gh pr merge <number> --merge --match-head-commit <reviewed-sha>
```

Avoid `--delete-branch` while Multica worktrees still own the feature branch.

For the complete role roster and skill mapping, see
[Sam Local Agent Roster](agent-roster.md).
