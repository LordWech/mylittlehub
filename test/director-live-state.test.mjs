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
      { name: "Claude Frontend Builder", status: "idle" },
      { name: "Codex Implementation Reviewer", status: "idle" },
      { name: "Codex Release Engineer", status: "idle" }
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
  assert.match(liveBuilder, /pr", "list"/);
  assert.doesNotMatch(liveBuilder, /issue", "create"|comment", "create"|pr", "merge"|repo", "edit"/);
});
