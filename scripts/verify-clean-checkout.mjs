#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "mylittlehub-clean-"));
const cloneDir = path.join(tempRoot, "repo");

console.log("mylittlehub clean checkout verification");
console.log(`temp: ${tempRoot}`);

try {
  run("git clone current repository", "git", ["clone", "--quiet", root, cloneDir]);
  run("verify cloned checkout", "npm", ["run", "verify"], cloneDir);
  console.log("verify-clean-checkout: ready");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

function run(label, command, args, cwd = root) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: "pipe"
  });

  if (result.status === 0) {
    console.log(`ok: ${label}`);
    if (result.stdout.trim()) {
      console.log(indent(result.stdout.trim()));
    }
    return;
  }

  console.error(`fail: ${label}`);
  if (result.stdout.trim()) console.error(indent(result.stdout.trim()));
  if (result.stderr.trim()) console.error(indent(result.stderr.trim()));
  process.exit(result.status ?? 1);
}

function indent(text) {
  return text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
}
