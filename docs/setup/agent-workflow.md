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

## Terminal Status Discipline

Agents must close their own issue as `done` when all of these are true:

- the assigned work is complete
- the final evidence comment has been posted
- no blocker or required change remains
- the task is not waiting for founder input

Use `in_review` only when another agent must still review that exact issue
before it can count as complete. Do not leave planning, audit, review, or
comment-only revision tasks in `in_review` after posting a final accepted
outcome. A completed run plus an `in_review` issue blocks staged pipelines.

The controller must reconcile stage status before promoting the next stage:

1. Inspect each child issue in the completed stage.
2. If an issue has a completed run and final evidence but remains `in_review`,
   verify the evidence and move it to `done`.
3. Promote the next stage only after every dependency issue is terminal.
4. Record this as terminal-status reconciliation, not as implementation work.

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

## External Exact-Head Approval

Exact-head approval is an external reviewer record. It must live in a Multica
comment, GitHub review/comment, or other controller metadata, not as a
self-updating SHA line inside the same PR.

Do not require an in-repo file such as `EVIDENCE-LEDGER.md` to contain the final
current PR head SHA as a release gate. A commit cannot contain its own final
hash: editing the file changes the commit hash, which makes the recorded value
stale again.

Use this split:

- Builder records in-repo evidence: package id, branch, PR URL, changed files,
  test commands, screenshots/artifacts, known limitations, and implementation
  evidence baseline.
- Reviewer records external approval evidence: reviewer runtime, exact reviewed
  PR head SHA, decision, commands run, screenshots/artifacts, and required
  changes if any.
- Release Engineer merges only when the latest PR head equals an external
  approved-head record from an independent reviewer runtime.

If a task says "update the evidence ledger to the current PR head SHA", the
agent must check whether that edit creates a new commit. If yes, stop and report
a workflow-template defect instead of creating another SHA-only commit.

## Merge Guard

Use:

```bash
gh pr merge <number> --merge --match-head-commit <reviewed-sha>
```

Avoid `--delete-branch` while Multica worktrees still own the feature branch.

For the complete role roster and skill mapping, see
[Sam Local Agent Roster](agent-roster.md).
