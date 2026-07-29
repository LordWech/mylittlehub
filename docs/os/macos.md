# macOS Setup

## 1. Install Base Tools

Install Xcode Command Line Tools:

```bash
xcode-select --install
```

Install Homebrew from:

```text
https://brew.sh
```

Install core packages:

```bash
brew install git gh node pnpm docker
```

Install GitHub Desktop if preferred:

```text
https://desktop.github.com
```

## 2. Authenticate GitHub

```bash
gh auth login
gh auth status
```

Recommended:

- Protocol: HTTPS
- Authenticate Git with GitHub CLI: yes

## 3. Install Runtime Apps

Install:

- Multica desktop or local Multica server.
- Claude Code.
- Codex desktop/CLI.
- Docker Desktop if Multica uses Docker.

## 4. Verify

```bash
git --version
gh --version
node --version
npm --version
docker --version
```

Then run:

```bash
./scripts/check-prereqs.sh
```

