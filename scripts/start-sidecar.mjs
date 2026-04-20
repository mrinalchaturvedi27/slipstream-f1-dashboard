#!/usr/bin/env node
/**
 * Idempotent sidecar bootstrap + launcher.
 *
 * Strategy (in order):
 *   1) uv      — fast Python pkg/venv manager; works without apt python3-venv
 *   2) python -m venv  — stdlib (needs python3-venv on Debian/Ubuntu)
 *   3) virtualenv via pip --user --break-system-packages
 *   4) clear error with the exact apt command for this Python version
 *
 * Once a venv exists, installs requirements if fastapi can't be imported,
 * then execs uvicorn on :8000 (overridable with SIDECAR_PORT).
 *
 * Designed so `npm run dev` just works on a fresh clone.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SIDECAR = join(ROOT, "sidecar");
const VENV = join(SIDECAR, ".venv");
const PORT = process.env.SIDECAR_PORT || "8000";

const IS_WIN = process.platform === "win32";
const BIN = IS_WIN ? "Scripts" : "bin";
const VENV_PY = join(VENV, BIN, IS_WIN ? "python.exe" : "python");
const VENV_UVICORN = join(VENV, BIN, IS_WIN ? "uvicorn.exe" : "uvicorn");

// uv's installer drops the binary in ~/.local/bin; shells don't always have
// that on PATH in non-interactive subprocesses.
process.env.PATH = `${join(homedir(), ".local", "bin")}${delimiter}${process.env.PATH || ""}`;

const log = (m) => process.stdout.write(`[sidecar] ${m}\n`);
const warn = (m) => process.stderr.write(`[sidecar] ${m}\n`);

function which(cmd) {
  const r = spawnSync(IS_WIN ? "where" : "which", [cmd], { stdio: "pipe", encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim().split("\n")[0] : null;
}

function exec(cmd, args, opts = {}) {
  return spawnSync(cmd, args, { cwd: SIDECAR, stdio: "pipe", encoding: "utf8", ...opts });
}

function inherit(cmd, args) {
  return spawnSync(cmd, args, { cwd: SIDECAR, stdio: "inherit" });
}

function findPython() {
  for (const c of ["python3", "python"]) {
    const r = exec(c, ["--version"]);
    if (r.status === 0 && /Python 3/.test(r.stdout + r.stderr)) return c;
  }
  return null;
}

function pythonShortVer(py) {
  const r = exec(py, ["-c", "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')"]);
  return (r.stdout || "").trim() || "3";
}

function tryUvVenv() {
  if (!which("uv")) return false;
  log("creating venv with uv");
  const r = inherit("uv", ["venv", ".venv"]);
  return r.status === 0 && existsSync(VENV_PY);
}

function tryStdlibVenv(py) {
  log("creating venv with python -m venv");
  const r = exec(py, ["-m", "venv", ".venv"], { stdio: "pipe" });
  if (r.status === 0 && existsSync(VENV_PY)) return true;
  // surface the diagnostic but don't abort — we'll try the next strategy
  if (r.stderr && /ensurepip is not available/i.test(r.stderr)) {
    warn("python -m venv missing ensurepip — falling back");
  }
  return false;
}

function tryVirtualenvViaUserPip(py) {
  log("attempting pip --user virtualenv");
  const i = exec(py, ["-m", "pip", "install", "--user", "--break-system-packages", "--quiet", "virtualenv"]);
  if (i.status !== 0) return false;
  const v = inherit(py, ["-m", "virtualenv", ".venv"]);
  return v.status === 0 && existsSync(VENV_PY);
}

function bootstrapVenv() {
  if (existsSync(VENV_PY)) return true;
  const py = findPython();
  if (!py) {
    warn("✖ Python 3 not found on PATH. Install it from https://www.python.org/downloads/.");
    warn("  Next.js will keep running — only the /live page needs the sidecar.");
    return false;
  }
  if (tryUvVenv()) return true;
  if (tryStdlibVenv(py)) return true;
  if (tryVirtualenvViaUserPip(py)) return true;

  const ver = pythonShortVer(py);
  warn(
    [
      "",
      "✖ Could not create the Python venv automatically.",
      "",
      "  Easiest fix: install uv (fast, no sudo needed)",
      "    curl -LsSf https://astral.sh/uv/install.sh | sh",
      "    npm run dev    # try again — uv handles everything",
      "",
      "  Or, on Debian/Ubuntu, install the venv apt package:",
      `    sudo apt install python${ver}-venv`,
      "",
      "  Next.js will keep running. The /live page is the only thing that needs the sidecar.",
    ].join("\n"),
  );
  return false;
}

function depsInstalled() {
  const r = spawnSync(VENV_PY, ["-c", "import fastapi, fastf1, uvicorn"], {
    cwd: SIDECAR,
    stdio: "pipe",
  });
  return r.status === 0;
}

function installDeps() {
  log("installing Python dependencies (this takes ~30–60s the first time)…");
  // Prefer uv when available — much faster install than vanilla pip.
  if (which("uv")) {
    const r = inherit("uv", ["pip", "install", "--python", VENV_PY, "-r", "requirements.txt"]);
    if (r.status === 0) return true;
    warn("uv pip install failed, falling back to venv pip");
  }
  const pip = join(VENV, BIN, IS_WIN ? "pip.exe" : "pip");
  const upgrade = inherit(VENV_PY, ["-m", "pip", "install", "--upgrade", "--quiet", "pip"]);
  if (upgrade.status !== 0) warn("pip upgrade failed (continuing anyway)");
  const r = inherit(pip, ["install", "--quiet", "-r", "requirements.txt"]);
  return r.status === 0;
}

if (!bootstrapVenv()) {
  // exit cleanly so concurrently doesn't kill the web process
  process.exit(0);
}

if (!depsInstalled()) {
  if (!installDeps()) {
    warn("✖ Dependency install failed. See messages above. Next.js will keep running.");
    process.exit(0);
  }
}

if (!existsSync(VENV_UVICORN)) {
  warn("✖ uvicorn missing from venv after install — something went wrong. Next.js will keep running.");
  process.exit(0);
}

log(`booting uvicorn on :${PORT}`);
const proc = spawn(VENV_UVICORN, ["main:app", "--host", "0.0.0.0", "--port", PORT, "--reload"], {
  cwd: SIDECAR,
  stdio: "inherit",
});
proc.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => proc.kill("SIGINT"));
process.on("SIGTERM", () => proc.kill("SIGTERM"));
