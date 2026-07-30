#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const evidenceDir = path.join(root, "evidence", "director-dashboard");
const port = 4174;
const chromePath = findChrome();

if (!chromePath) {
  console.error("director dashboard screenshot: Chrome not found");
  process.exit(1);
}

fs.mkdirSync(evidenceDir, { recursive: true });

const server = spawn(process.execPath, ["scripts/serve-director-dashboard.mjs", String(port)], {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"]
});

try {
  await waitForServer(port);
  await capture("desktop", "1440,1100", "/");
  await capture("mobile", "500,1100", "/");
  await capture("work-desktop", "1440,1100", "/#work");
  await capture("work-mobile", "500,1100", "/#work");
  await capture("operator-desktop", "1440,1100", "/?focus=operator");
  await capture("operator-mobile", "500,1100", "/?focus=operator");
  await capture("ideas-desktop", "1440,1100", "/?focus=ideas");
  await capture("ideas-mobile", "500,1100", "/?focus=ideas");
  await capture("evidence-desktop", "1440,1100", "/?focus=evidence");
  await capture("evidence-mobile", "500,1100", "/?focus=evidence");
  await capture("guardrails-desktop", "1440,1100", "/?focus=guardrails");
  await capture("guardrails-mobile", "500,1100", "/?focus=guardrails");
  console.log(`director dashboard screenshots: ${path.relative(root, evidenceDir)}`);
} finally {
  server.kill("SIGTERM");
}

async function capture(name, size, pagePath) {
  const output = path.join(evidenceDir, `${name}.png`);
  await run(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--virtual-time-budget=1000",
    `--window-size=${size}`,
    `--screenshot=${output}`,
    `http://127.0.0.1:${port}${pagePath}`
  ]);
}

function findChrome() {
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

async function waitForServer(serverPort) {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${serverPort}/`);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("Timed out waiting for dashboard server");
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "ignore" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(command)} exited with code ${code}`));
    });
  });
}
