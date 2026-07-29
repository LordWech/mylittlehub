# Linux Setup

The exact package manager depends on the distribution. The commands below use
Ubuntu/Debian style packages.

## 1. Install Base Tools

```bash
sudo apt update
sudo apt install -y git curl ca-certificates build-essential
```

Install Node.js LTS from NodeSource or your preferred version manager.

Install GitHub CLI:

```bash
type -p curl >/dev/null || sudo apt install curl -y
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
  | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
sudo chmod go+r /usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
  | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh -y
```

Install Docker using Docker's official Linux instructions for your distro.

## 2. Authenticate GitHub

```bash
gh auth login
gh auth status
```

## 3. Install Runtime Apps

Install or configure:

- Multica local server.
- Claude Code.
- Codex CLI or desktop equivalent.
- Docker engine.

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

