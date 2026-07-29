# Old Project Audit Workflow

Use this workflow when agents are given access to an existing project, old repo,
prototype, or abandoned build.

The goal is not to copy old code blindly. The goal is to learn what exists,
identify risks, and decide what should be kept, rebuilt, or discarded.

## Inputs

- repository URL or local path
- product goal
- known problems
- screenshots or demos
- deployment URL, if available
- any sensitive-data warnings

## Audit Roles

Required:

- Technical Architect
- Security And Privacy Reviewer
- UX Product Designer
- Product Strategist
- Implementation Planner
- Contrarian Reviewer

Optional:

- Backend Reviewer
- Frontend Reviewer
- Data/Database Reviewer
- DevOps Reviewer

## Audit Areas

### Product

- feature inventory
- user workflows
- missing workflows
- unclear or unused features
- product-market fit concerns

### UX/UI

- navigation
- screen consistency
- accessibility
- responsiveness
- visual quality
- confusing flows

### Architecture

- stack
- folder structure
- module boundaries
- service/data layer separation
- dependency risks
- scalability concerns

### Security And Privacy

- authentication
- authorization
- session storage
- secrets handling
- sensitive data exposure
- audit logging
- dependency vulnerabilities

### Data

- schema design
- tenancy assumptions
- migration quality
- backup/restore assumptions
- data integrity risks

### Testing And Delivery

- unit tests
- integration tests
- E2E tests
- CI/CD
- deployment config
- rollback path

## Output

Create:

```text
OLD-PROJECT-AUDIT.md
REUSE-DECISION.md
SECURITY-RISK-REVIEW.md
IMPROVEMENT-BACKLOG.md
REBUILD-OR-ITERATE-RECOMMENDATION.md
```

## Reuse Classifications

Classify each area:

- `keep`: safe and useful
- `adapt`: useful idea, needs rewrite or cleanup
- `reference only`: learn from it, do not copy
- `discard`: harmful, obsolete, insecure, or misleading
- `blocked`: cannot decide without more evidence

## Final Recommendation

The final audit must answer:

- Should we continue this project or rebuild?
- What should be reused?
- What must not be reused?
- What are the top security risks?
- What are the top product improvements?
- What is the recommended first implementation package?

