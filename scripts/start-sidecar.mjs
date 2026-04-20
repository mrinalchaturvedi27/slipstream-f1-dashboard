#!/usr/bin/env node
/**
 * Idempotent sidecar bootstrap + launcher.
 *
 * - Checks Python 3 is available
 * - Creates sidecar/.venv on first run
 * - Installs requirements if fastapi isn't importable
 * - Execs uvicorn against main:app on port 8000 (overridable with SIDECAR_PORT)
 *
 * Designed so `npm run dev` just works on a fresh clone.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SIDECAR = join(ROOT, "sidecar");
const VENV = join(SIDECAR, ".venv");
const PORT = process.env.SIDECAR_PORT || "8000";

const IS_WIN = process.platform === "win32";
const BIN = IS_WIN ? "Scripts" : "bin";
const VENV_PY = join(VENV, BIN, IS_WIN ? "python.exe" : "python");
const VENV_UVICORN = join(VENV, BIN, IS_WIN ? "uvicorn.exe" : "uvicorn");

function log(msg) {
  process.stdout.write(`[sidecar] ${msg}\n`);
}

function die(msg) {
  process.stderr.write(`[sidecar] ✖ ${msg}\n`);
  process.exit(1);
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", cwd: SIDECAR, ...opts });
  if (r.status !== 0) die(`command failed: ${cmd} ${args.join(" ")}`);
}

function quiet(cmd, args) {
  return spawnSync(cmd, args, { cwd: SIDECAR, stdio: "pipe", encoding: "utf8" });
}

function findPython() {
  for (const c of ["python3", "python"]) {
    const r = quiet(c, ["--version"]);
    if (r.status === 0 && /Python 3/.test(r.stdout + r.stderr)) return c;
  }
  return null;
}

const python = findPython();
if (!python) {
  die(
    "Python 3 not found on PATH. Install it (https://www.python.org/downloads/) and retry. " +
      "The Next.js app will still run — only the /live page needs this.",
  );
}

if (!existsSync(VENV_PY)) {
  log(`creating virtualenv at sidecar/.venv (one-time)`);
  run(python, ["-m", "venv", ".venv"]);
}

// Check whether requirements are already installed (fastapi as canary).
const canary = spawnSync(VENV_PY, ["-c", "import fastapi, fastf1, uvicorn"], {
  cwd: SIDECAR,
  stdio: "pipe",
});
if (canary.status !== 0) {
  log("installing Python dependencies (this takes ~30–60s the first time)…");
  run(VENV_PY, ["-m", "pip", "install", "--upgrade", "--quiet", "pip"]);
  run(VENV_PY, ["-m", "pip", "install", "--quiet", "-r", "requirements.txt"]);
}

log(`booting uvicorn on :${PORT}`);
const proc = spawn(VENV_UVICORN, ["main:app", "--host", "0.0.0.0", "--port", PORT, "--reload"], {
  cwd: SIDECAR,
  stdio: "inherit",
});
proc.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => proc.kill("SIGINT"));
process.on("SIGTERM", () => proc.kill("SIGTERM"));
