# Director Control Center Contracts

`DCC-001` defines the structured data foundation for the Director Control
Center.

## Files

- Schema: `schemas/director-control-center.schema.json`
- Sample fixture: `fixtures/director/sample-project-state.json`
- Validator: `scripts/validate-director-contracts.mjs`
- Tests: `test/director-contracts.test.mjs`

## Contract Objects

- project
- package
- agent
- evidence
- founder decision
- blocker
- exact-head approval
- terminal-status reconciliation

## Evidence Types

Evidence is typed so the control center can distinguish:

- GitHub PR evidence
- Multica comments
- local command output
- CI checks
- screenshots
- founder decisions
- reviews
- releases

## Exact-Head Approval

Exact-head approval is modeled as `exactHeadApproval` and must reference
external evidence. It must not rely on an in-repo ledger line that tries to
contain the final current PR head SHA.

## Terminal-Status Reconciliation

Terminal-status reconciliation is modeled separately so the control center can
show when the controller repaired a workflow issue such as a completed planning
task left in `in_review`.

## Validation

Run:

```bash
npm run validate:contracts
npm test
```

The DCC-002 read-only dashboard uses
`fixtures/director/sample-project-state.json` as its first data source.
