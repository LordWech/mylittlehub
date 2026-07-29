# Multica Setup

## Required Environment

The local Multica backend needs these values:

- `GITHUB_APP_SLUG`
- `GITHUB_WEBHOOK_SECRET`
- `GITHUB_APP_ID`
- `GITHUB_APP_PRIVATE_KEY`

For the local desktop/self-hosted setup, these are usually stored in:

```text
~/.multica/server/.env
```

The backend container or process must receive the same environment values.
Restart/recreate the backend after changing them.

## Workspace Mapping

Every new Multica workspace needs a mapping to the GitHub App installation.
Installing the GitHub App for all repositories is not enough by itself.

Expected mapping fields:

- workspace ID
- GitHub installation ID
- GitHub account login
- account type

## Workspace Strategy

Recommended:

- Keep one stable workspace for the agency/team.
- Use Multica projects for individual products or drills.
- Create separate workspaces only when permissions, repositories, or clients
  need isolation.

## Agent Strategy

Create separate agents/runtimes for:

- Claude Builder
- Codex Reviewer
- Codex Release Engineer

The same runtime must not review its own work.

