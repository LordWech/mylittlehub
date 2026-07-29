# GitHub App Setup

Multica needs a GitHub App so it can receive PR events and query PR snapshots.

## Required Repository Permissions

- Metadata: Read-only
- Pull requests: Read-only
- Contents: Read-only
- Checks: Read-only
- Commit statuses: Read-only

Metadata is mandatory for GitHub Apps. Pull requests allow basic PR linking.
Contents, Checks, and Commit statuses allow richer PR snapshots.

## Required Webhook Events

- Pull request
- Check suite

## Webhook URL

Use a stable URL:

```text
https://multica.schoolos.uk/api/webhooks/github
```

Do not use a temporary Cloudflare tunnel URL for a permanent GitHub App.

## After Changing Permissions

Changing the GitHub App definition is not enough. Also update the installed app:

1. Open GitHub settings.
2. Open Installed GitHub Apps.
3. Select the Multica app.
4. Accept permission changes.
5. Confirm repository access includes the target repositories.

## Values To Record

Record these in your private setup notes:

- GitHub App slug
- GitHub App ID
- Installation ID
- Private key file location
- Webhook secret location

Do not commit private keys, webhook secrets, or `.env` files.

