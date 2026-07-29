# Planning Council

The Planning Council turns rough ideas, old projects, screenshots, notes, or
founder direction into implementation-ready product documents.

No code is written during this phase. The council exists to reduce drift before
build agents start work.

## Purpose

The council must:

- understand the founder's idea
- challenge weak assumptions
- research where evidence is needed
- propose better options when appropriate
- identify product, design, technical, security, privacy, and delivery risks
- produce detailed documents for founder approval
- convert approved plans into build-ready packages

## Core Roles

### Product Strategist

Owns:

- problem definition
- target users
- product value
- scope and priorities
- business tradeoffs

Must ask:

- Who is this for?
- What pain does it solve?
- Why now?
- What should not be built yet?

### UX Product Designer

Owns:

- user journeys
- information architecture
- screen inventory
- interaction patterns
- usability risks

Must ask:

- Can a real user complete the main workflow?
- Where will users get confused?
- What evidence is needed before visual design?

### Technical Architect

Owns:

- system architecture
- data model draft
- API/integration approach
- technology constraints
- build sequencing

Must ask:

- What foundation must exist before features?
- What are the hard dependencies?
- What could become expensive to fix later?

### Security And Privacy Reviewer

Owns:

- auth and session risks
- permissions and access control
- data privacy
- abuse cases
- compliance and sensitive data handling

Must ask:

- What data is sensitive?
- Who can access what?
- What could leak or be misused?
- What must be blocked before build?

### Market And Research Analyst

Owns:

- competitor review
- user/market evidence
- pricing and positioning signals
- assumptions needing validation

Must ask:

- What alternatives already exist?
- What do users expect from this type of product?
- Which claims need evidence?

### Implementation Planner

Owns:

- phases
- milestones
- package breakdown
- acceptance criteria
- review gates

Must ask:

- What is the smallest valuable first version?
- What can be built independently?
- What evidence proves each package is done?

### Contrarian Reviewer

Owns:

- deliberate pushback
- detecting shallow agreement
- identifying hidden costs
- protecting against overbuilding

Must ask:

- What if this idea is wrong?
- What assumption would break the plan?
- What simpler option should be considered?

## Required Outputs

Small project:

- one `PROJECT-PLAN.md`
- one `APPROVAL-DECISION.md`

Larger project:

- `PRODUCT-BRIEF.md`
- `USER-PERSONAS.md`
- `RESEARCH-NOTES.md`
- `COMPETITOR-ANALYSIS.md`
- `FEATURE-SPEC.md`
- `SECURITY-RISK-REVIEW.md`
- `TECHNICAL-ARCHITECTURE.md`
- `DATA-MODEL-DRAFT.md`
- `IMPLEMENTATION-ROADMAP.md`
- `APPROVAL-DECISION.md`

## Exit Gate

The planning phase is complete only when:

- disagreements are recorded
- risks are classified
- open questions are explicit
- implementation phases are sequenced
- founder approval is recorded
- build packages can be created from the approved plan

