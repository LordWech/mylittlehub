# Idea To Product Plan Workflow

Use this workflow when the founder has an idea but no approved product plan.

## Inputs

Required:

- idea summary
- intended users
- desired outcome
- known constraints

Optional:

- screenshots
- sketches
- competitor links
- old repository
- documents
- voice notes transcribed into text
- budget or deadline

## Workflow

### Step 1. Create Planning Issue

Create a Multica issue titled:

```text
PLAN: <project or idea name>
```

Attach or link all intake material.

### Step 2. Assign Planning Council

Assign:

- Product Strategist
- UX Product Designer
- Technical Architect
- Security And Privacy Reviewer
- Market And Research Analyst
- Implementation Planner
- Contrarian Reviewer

Small ideas can use fewer roles, but must still include:

- product
- technical
- security
- contrarian

### Step 3. Independent First Pass

Each role posts:

- understanding of the idea
- strongest opportunity
- top risks
- missing information
- recommendation

### Step 4. Research And Validation

Research only what materially changes the plan:

- competitors
- user expectations
- technical feasibility
- compliance/privacy constraints
- integration requirements
- pricing and business model

All research notes must separate:

- source facts
- agent interpretation
- confidence level

### Step 5. Deliberation

Run the challenge round from `deliberation-protocol.md`.

The Contrarian Reviewer must challenge:

- scope
- feasibility
- user value
- security/privacy assumptions
- timeline realism

### Step 6. Draft Plan

Implementation Planner assembles:

- product brief
- feature scope
- architecture draft
- security risks
- roadmap
- open questions
- approval decision options

### Step 7. Founder Approval

Founder chooses:

- approve as written
- approve with changes
- request another planning round
- reject/defer

### Step 8. Build Package Creation

Only after approval:

- create build packages
- assign builder/reviewer/release roles
- define acceptance criteria
- define evidence requirements

## Output Location

Recommended:

```text
docs/plans/<project-slug>/
  PRODUCT-BRIEF.md
  RESEARCH-NOTES.md
  FEATURE-SPEC.md
  SECURITY-RISK-REVIEW.md
  TECHNICAL-ARCHITECTURE.md
  IMPLEMENTATION-ROADMAP.md
  APPROVAL-DECISION.md
```

