# Windows Setup

Use Windows 11 with PowerShell 7 where possible. WSL2 is recommended for Linux
style agent workflows, but native Windows can still manage GitHub and docs.

## 1. Install Base Tools

Install:

- Git for Windows: `https://git-scm.com/download/win`
- GitHub Desktop: `https://desktop.github.com`
- GitHub CLI: `https://cli.github.com`
- Node.js LTS: `https://nodejs.org`
- Docker Desktop: `https://www.docker.com/products/docker-desktop/`
- PowerShell 7: `https://github.com/PowerShell/PowerShell`

Enable WSL2 if you want Linux-compatible agent worktrees:

```powershell
wsl --install
```

## 2. Authenticate GitHub

```powershell
gh auth login
gh auth status
```

Recommended:

- Protocol: HTTPS
- Authenticate Git with GitHub CLI: yes

## 3. Install Runtime Apps

Install:

- Multica desktop or local server.
- Claude Code.
- Codex desktop/CLI.
- Docker Desktop.

## 4. Verify

```powershell
git --version
gh --version
node --version
npm --version
docker --version
```

Then run:

```powershell
.\scripts\check-prereqs.ps1
```

