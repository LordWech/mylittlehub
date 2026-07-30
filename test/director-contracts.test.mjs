import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import {
  readJson,
  validateDirectorState
} from "../scripts/validate-director-contracts.mjs";

const root = path.resolve(import.meta.dirname, "..");
const schema = readJson(path.join(root, "schemas/director-control-center.schema.json"));
const fixture = readJson(path.join(root, "fixtures/director/sample-project-state.json"));

test("sample Director Control Center fixture satisfies DCC-001 contracts", () => {
  assert.deepEqual(validateDirectorState(fixture, schema), []);
});

test("exact-head approval must reference external evidence", () => {
  const broken = structuredClone(fixture);
  broken.exactHeadApprovals[0].externalEvidenceId = "evidence:sgn-command-check";

  assert.match(
    validateDirectorState(broken, schema).join("\n"),
    /must use external review evidence/
  );
});

test("packages cannot reference unknown agents", () => {
  const broken = structuredClone(fixture);
  broken.packages[0].reviewerAgentId = "agent:missing";

  assert.match(
    validateDirectorState(broken, schema).join("\n"),
    /reviewerAgentId references unknown id/
  );
});

test("terminal reconciliation records must identify a known controller agent", () => {
  const broken = structuredClone(fixture);
  broken.terminalStatusReconciliations[0].reconciledBy = "agent:missing";

  assert.match(
    validateDirectorState(broken, schema).join("\n"),
    /reconciledBy references unknown id/
  );
});
