$ErrorActionPreference = "Continue"
$missing = $false

function Test-Command {
  param([string]$Name)

  $cmd = Get-Command $Name -ErrorAction SilentlyContinue
  if ($cmd) {
    try {
      $version = & $Name --version 2>$null | Select-Object -First 1
      Write-Host "ok: $Name -> $version"
    } catch {
      Write-Host "ok: $Name"
    }
  } else {
    Write-Host "missing: $Name"
    $script:missing = $true
  }
}

Test-Command git
Test-Command gh
Test-Command node
Test-Command npm

if (Get-Command docker -ErrorAction SilentlyContinue) {
  $dockerVersion = docker --version 2>$null | Select-Object -First 1
  Write-Host "ok: docker -> $dockerVersion"
} else {
  Write-Host "warning: docker not found; required only if your Multica setup uses Docker"
}

if (Get-Command gh -ErrorAction SilentlyContinue) {
  gh auth status *> $null
  if ($LASTEXITCODE -eq 0) {
    Write-Host "ok: gh authenticated"
  } else {
    Write-Host "missing: gh authentication"
    $missing = $true
  }
}

if ($missing) {
  Write-Host "prerequisites: incomplete"
  exit 1
}

Write-Host "prerequisites: ready"
