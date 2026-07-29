#!/usr/bin/env bash
set -u

missing=0

check_cmd() {
  local name="$1"
  if command -v "$name" >/dev/null 2>&1; then
    printf "ok: %s -> %s\n" "$name" "$("$name" --version 2>/dev/null | head -n 1)"
  else
    printf "missing: %s\n" "$name"
    missing=1
  fi
}

check_cmd git
check_cmd gh
check_cmd node
check_cmd npm

if command -v docker >/dev/null 2>&1; then
  printf "ok: docker -> %s\n" "$(docker --version 2>/dev/null | head -n 1)"
else
  printf "warning: docker not found; required only if your Multica setup uses Docker\n"
fi

if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    printf "ok: gh authenticated\n"
  else
    printf "missing: gh authentication\n"
    missing=1
  fi
fi

if [ "$missing" -eq 0 ]; then
  printf "prerequisites: ready\n"
else
  printf "prerequisites: incomplete\n"
fi

exit "$missing"

