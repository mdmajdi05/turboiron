import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCKFILE = path.join(ROOT, ".next", "dev", "lock");

async function readRunningServer() {
  let info;
  try {
    info = JSON.parse(await fs.readFile(LOCKFILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" || error instanceof SyntaxError) return null;
    throw error;
  }

  if (!Number.isInteger(info.pid) || typeof info.appUrl !== "string") return null;

  try {
    process.kill(info.pid, 0);
  } catch (error) {
    if (error.code === "ESRCH") return null;
    if (error.code !== "EPERM") throw error;
  }

  let url;
  try {
    url = new URL(info.appUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const request = url.protocol === "https:" ? https : http;
  return new Promise((resolve) => {
    const probe = request.get(url, (response) => {
      response.resume();
      resolve(info);
    });
    probe.setTimeout(1000, () => {
      probe.destroy();
      resolve(null);
    });
    probe.on("error", () => resolve(null));
  });
}

function runNodeScript(scriptName) {
  const scriptPath = path.join(ROOT, "scripts", scriptName);
  const result = spawnSync(process.execPath, [scriptPath], {
    cwd: ROOT,
    stdio: "inherit",
  });

  if (result.error) {
    console.error(`Failed to run ${scriptName}:`, result.error);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function hasBuiltData() {
  const partsDir = path.join(ROOT, "public", "data", "parts");
  try {
    const files = await fs.readdir(partsDir);
    return files.some((file) => file.endsWith(".json"));
  } catch {
    return false;
  }
}

const existingServer = await readRunningServer();
if (existingServer) {
  console.log(`Dev server is already running at ${existingServer.appUrl}; reusing it.`);
} else {
  // Remove stale lockfile if the previous server is no longer alive
  await fs.rm(LOCKFILE, { force: true }).catch(() => {});

  if (!(await hasBuiltData())) {
    console.log("Building catalogue data shards (first-time setup)...");
    runNodeScript("build-data.mjs");
    runNodeScript("check-faq-count.mjs");
  }

  console.log("Starting Next.js dev server...");
  const nextCli = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextCli, "dev", "--turbopack", ...process.argv.slice(2)], {
    cwd: ROOT,
    env: process.env,
    stdio: "inherit",
  });

  child.on("error", (error) => {
    console.error("Failed to start Next.js dev server:", error);
    process.exitCode = 1;
  });
  child.on("close", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
    } else {
      process.exitCode = code ?? 1;
    }
  });
}
