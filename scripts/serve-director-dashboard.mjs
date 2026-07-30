#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { timingSafeEqual as nodeTimingSafeEqual } from "node:crypto";
import { buildDirectorState } from "./build-director-live-state.mjs";

const root = process.cwd();
const port = Number(process.env.PORT || process.argv[2] || 4173);
const fixturePath = path.join(root, "fixtures/director/sample-project-state.json");
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"]
]);

const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", `http://127.0.0.1:${port}`);

  if (!isAuthorized(request)) {
    response.writeHead(401, {
      "content-type": "text/plain; charset=utf-8",
      "www-authenticate": 'Basic realm="mylittlehub director"'
    });
    response.end("Authentication required");
    return;
  }

  if (url.pathname === "/api/director-state") {
    serveDirectorState(url, response);
    return;
  }

  const pathname = url.pathname === "/" ? "/app/director-dashboard/index.html" : url.pathname;
  const filePath = path.normalize(path.join(root, pathname));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    response.writeHead(200, {
      "content-type": contentTypes.get(path.extname(filePath)) || "application/octet-stream"
    });
    response.end(data);
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`director dashboard: http://127.0.0.1:${port}/`);
});

function serveDirectorState(url, response) {
  const liveRequested = process.env.DIRECTOR_LIVE_READONLY === "1" || url.searchParams.get("live") === "1";
  let source = "fixture";
  let state = readFixtureState();

  if (liveRequested) {
    try {
      state = buildDirectorState();
      source = "live-readonly";
    } catch (error) {
      source = "fixture-fallback";
      state = readFixtureState(error);
    }
  }

  response.writeHead(200, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-director-state-source": source
  });
  response.end(JSON.stringify(state));
}

function readFixtureState(error) {
  const state = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  if (error) {
    state.generatedAt = new Date().toISOString();
  }
  return state;
}

function isAuthorized(request) {
  const configured = process.env.DIRECTOR_BASIC_AUTH;
  if (!configured) {
    return true;
  }

  const expected = `Basic ${Buffer.from(configured).toString("base64")}`;
  const provided = request.headers.authorization || "";
  return timingSafeEqual(provided, expected);
}

function timingSafeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return cryptoSafeEqual(leftBuffer, rightBuffer);
}

function cryptoSafeEqual(leftBuffer, rightBuffer) {
  try {
    return nodeTimingSafeEqual(leftBuffer, rightBuffer);
  } catch {
    return false;
  }
}
