import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildDirectorStateFromPayloads } from "../scripts/build-director-live-state.mjs";
import { validateDirectorState, readJson } from "../scripts/validate-director-contracts.mjs";

const root = path.resolve(import.meta.dirname, "..");
const schema = readJson(path.join(root, "schemas/director-control-center.schema.json"));
const server = fs.readFileSync(path.join(root, "scripts/serve-director-dashboard.mjs"), "utf8");
const liveBuilder = fs.readFileSync(path.join(root, "scripts/build-director-live-state.mjs"), "utf8");

test("live state adapter maps Multica and GitHub payloads to the director contract", () => {
  const state = buildDirectorStateFromPayloads({
    now: "2026-07-30T05:00:00.000Z",
    workspaceId: "db783501-c652-4939-a1b2-ac9af1dea4ca",
    projectId: "811114ab-276d-43cb-a091-8ef053d9921a",
    repositoryUrl: "https://github.com/LordWech/mylittlehub",
    projects: [
      {
        id: "811114ab-276d-43cb-a091-8ef053d9921a",
        title: "mylittlehub Setup Validation",
        status: "in_progress",
        workspace_id: "db783501-c652-4939-a1b2-ac9af1dea4ca"
      }
    ],
    agents: [
      { id: "claude-agent-1", name: "Claude Frontend Builder", status: "idle" },
      { id: "codex-reviewer-1", name: "Codex Implementation Reviewer", status: "idle" },
      { id: "codex-release-1", name: "Codex Release Engineer", status: "idle" }
    ],
    issues: [
      {
        identifier: "SAM-156",
        title: "Live read-only Director state adapter",
        description: "The dashboard reads external status without external writes.",
        status: "in_progress",
        stage: 1,
        updated_at: "2026-07-30T05:00:00Z"
      }
    ],
    issueComments: {
      "SAM-156": [
        {
          id: "comment-old",
          author_id: "claude-agent-1",
          author_type: "agent",
          content: [
            "## Review: SAM-156",
            "",
            "| **Reviewer runtime** | Claude |",
            "| **Reviewed head SHA** | `0000000000000000000000000000000000000000` |",
            "| **PR** | https://github.com/LordWech/mylittlehub/pull/6 |",
            "| **Decision** | **Approved** |"
          ].join("\n"),
          created_at: "2026-07-30T05:05:00Z"
        },
        {
          id: "comment-1",
          author_id: "claude-agent-1",
          author_type: "agent",
          content: [
            "## Re-review: SAM-156 - Latest Head Approval",
            "",
            "| Field | Value |",
            "|-------|-------|",
            "| **Reviewer runtime** | Claude |",
            "| **Reviewed head SHA** | `1111111111111111111111111111111111111111` |",
            "| **PR** | https://github.com/LordWech/mylittlehub/pull/6 |",
            "| **Decision** | **Approved** |"
          ].join("\n"),
          created_at: "2026-07-30T05:10:00Z"
        }
      ]
    },
    issueRuns: {
      "SAM-156": [
        {
          id: "run-1",
          agent_id: "codex-release-1",
          status: "completed",
          result: { output: "Release verification completed and issue set done." },
          completed_at: "2026-07-30T05:12:00Z"
        }
      ]
    },
    pullRequests: [
      {
        number: 6,
        title: "SAM-156 director: live read-only state",
        state: "OPEN",
        url: "https://github.com/LordWech/mylittlehub/pull/6",
        headRefName: "codex/director-live-readonly-state",
        headRefOid: "1111111111111111111111111111111111111111",
        updatedAt: "2026-07-30T05:00:00Z",
        statusCheckRollup: [
          {
            name: "verify",
            workflowName: "Verify",
            status: "COMPLETED",
            conclusion: "SUCCESS",
            completedAt: "2026-07-30T05:00:00Z",
            detailsUrl: "https://github.com/LordWech/mylittlehub/actions/runs/1"
          }
        ]
      }
    ]
  });

  assert.deepEqual(validateDirectorState(state, schema), []);
  assert.equal(state.projects[0].status, "building");
  assert.equal(state.packages[0].multicaIssueId, "SAM-156");
  assert.equal(state.evidence.some((item) => item.type === "ci_check"), true);
  assert.equal(state.evidence.some((item) => item.type === "review" && item.source.system === "multica"), true);
  assert.equal(state.exactHeadApprovals.length, 1);
  assert.equal(state.exactHeadApprovals[0].approvedHeadSha, "1111111111111111111111111111111111111111");
  assert.equal(state.exactHeadApprovals[0].reviewerRuntime, "claude");
});

test("live state adapter records completed Multica runs as terminal reconciliations", () => {
  const state = buildDirectorStateFromPayloads({
    now: "2026-07-30T05:00:00.000Z",
    workspaceId: "db783501-c652-4939-a1b2-ac9af1dea4ca",
    projectId: "811114ab-276d-43cb-a091-8ef053d9921a",
    repositoryUrl: "https://github.com/LordWech/mylittlehub",
    projects: [{ id: "811114ab-276d-43cb-a091-8ef053d9921a", title: "mylittlehub Setup Validation", status: "in_progress" }],
    agents: [{ id: "codex-release-1", name: "Codex Release Engineer", status: "idle" }],
    issues: [{ identifier: "SAM-200", title: "Done package", status: "done", updated_at: "2026-07-30T05:00:00Z" }],
    issueRuns: {
      "SAM-200": [
        {
          id: "run-200",
          agent_id: "codex-release-1",
          status: "completed",
          result: { output: "Merged and verified." },
          completed_at: "2026-07-30T05:01:00Z"
        }
      ]
    },
    pullRequests: []
  });

  assert.deepEqual(validateDirectorState(state, schema), []);
  assert.equal(state.terminalStatusReconciliations[0].issueId, "SAM-200");
  assert.equal(state.terminalStatusReconciliations[0].toStatus, "done");
});

test("director server exposes local state route with live opt-in fallback", () => {
  assert.match(server, /\/api\/director-state/);
  assert.match(server, /DIRECTOR_LIVE_READONLY/);
  assert.match(server, /fixture-fallback/);
});

test("live state builder only shells out to read-oriented commands", () => {
  assert.match(liveBuilder, /project", "list"/);
  assert.match(liveBuilder, /agent", "list"/);
  assert.match(liveBuilder, /issue", "list"/);
  assert.match(liveBuilder, /comment", "list"/);
  assert.match(liveBuilder, /issue", "runs"/);
  assert.match(liveBuilder, /pr", "list"/);
  assert.doesNotMatch(liveBuilder, /issue", "create"|comment", "create"|pr", "merge"|repo", "edit"/);
});
