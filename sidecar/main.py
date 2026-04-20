"""
FastF1 sidecar for the SLIPSTREAM F1 dashboard.

Provides:
- GET /health                     liveness
- GET /session/latest             most-recent completed session (FastF1) with results + laps
- GET /session/{year}/{round}/{s} specific session ("FP1","FP2","FP3","Q","SQ","S","R")
- GET /live/status                is a live session currently running (by F1 calendar)
- GET /live/timing                latest live timing snapshot (populated while live client running)
- POST /live/start                start the live-timing recorder in the background
- POST /live/stop                 stop the recorder

Run:
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Notes:
- FastF1 uses its own disk cache; we set it to ./.fastf1_cache on boot.
- During a non-race weekend, /live/status returns false and the dashboard falls back to /session/latest.
- The live recorder (SignalR client) only receives data while F1 is broadcasting live timing.
"""
from __future__ import annotations

import asyncio
import datetime as dt
import logging
import math
import os
import threading
from contextlib import asynccontextmanager
from typing import Any

import fastf1
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# --- FastF1 setup ---
CACHE_DIR = os.environ.get("FASTF1_CACHE") or os.path.join(os.path.dirname(__file__), ".fastf1_cache")
os.makedirs(CACHE_DIR, exist_ok=True)
fastf1.Cache.enable_cache(CACHE_DIR)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s :: %(message)s")
log = logging.getLogger("sidecar")

# --- Live state ---
class LiveState:
    def __init__(self) -> None:
        self.running: bool = False
        self.client: Any = None
        self.thread: threading.Thread | None = None
        self.messages: list[dict[str, Any]] = []
        self.latest_timing: dict[str, Any] = {}
        self.started_at: dt.datetime | None = None

    def snapshot(self) -> dict[str, Any]:
        return {
            "running": self.running,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "messages_captured": len(self.messages),
            "timing": self.latest_timing,
        }

LIVE = LiveState()


def _is_session_live(now: dt.datetime | None = None) -> dict[str, Any]:
    """Heuristic: find a session in the current/next F1 schedule within a live window."""
    now = now or dt.datetime.now(dt.timezone.utc)
    year = now.year
    try:
        sched = fastf1.get_event_schedule(year, include_testing=False)
    except Exception as e:
        log.warning("schedule fetch failed: %s", e)
        return {"live": False, "reason": "schedule_unavailable"}

    for _, ev in sched.iterrows():
        for key, dur_h in (
            ("Session1Date", 2),
            ("Session2Date", 2),
            ("Session3Date", 2),
            ("Session4Date", 2),
            ("Session5Date", 3),
        ):
            if key not in ev or pd.isna(ev[key]):
                continue
            start = pd.Timestamp(ev[key]).to_pydatetime().astimezone(dt.timezone.utc)
            end = start + dt.timedelta(hours=dur_h)
            if start <= now <= end:
                return {
                    "live": True,
                    "event": ev.get("EventName"),
                    "session": key,
                    "round": int(ev.get("RoundNumber", 0)),
                    "started_at": start.isoformat(),
                    "ends_at": end.isoformat(),
                }
    return {"live": False}


# JSON can't encode NaN/Inf floats, NaT, numpy scalars, or pandas Timestamps.
# One walker handles all of them; pandas' df.where(notna) would miss numpy
# scalars and Timestamps, so we don't pre-filter — _json_safe is enough.
def _json_safe(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, float):
        return None if math.isnan(v) or math.isinf(v) else v
    if isinstance(v, np.floating):
        f = float(v)
        return None if math.isnan(f) or math.isinf(f) else f
    if isinstance(v, np.integer):
        return int(v)
    if isinstance(v, np.bool_):
        return bool(v)
    if isinstance(v, (pd.Timestamp, pd.Timedelta)):
        return None if pd.isna(v) else str(v)
    if isinstance(v, dict):
        return {k: _json_safe(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [_json_safe(x) for x in v]
    try:
        if pd.isna(v):
            return None
    except (TypeError, ValueError):
        pass
    return v


def _serialize_results(df: pd.DataFrame | None) -> list[dict[str, Any]]:
    if df is None or df.empty:
        return []
    df = df.copy()
    for col in df.columns:
        if pd.api.types.is_datetime64_any_dtype(df[col]):
            df[col] = df[col].astype(str)
        elif pd.api.types.is_timedelta64_dtype(df[col]):
            df[col] = df[col].astype(str)
    return [_json_safe(r) for r in df.to_dict(orient="records")]


def _session_payload(session: fastf1.core.Session) -> dict[str, Any]:
    try:
        session.load(laps=True, telemetry=False, weather=True, messages=True)
    except Exception as e:
        log.warning("session.load failed: %s", e)

    results = _serialize_results(getattr(session, "results", None))
    laps_df = getattr(session, "laps", None)
    laps: list[dict[str, Any]] = []
    if laps_df is not None and not laps_df.empty:
        cols = [c for c in ["Driver", "DriverNumber", "LapNumber", "LapTime", "Sector1Time", "Sector2Time", "Sector3Time", "Compound", "TyreLife", "Stint", "Position"] if c in laps_df.columns]
        laps = _serialize_results(laps_df[cols])

    weather = _serialize_results(getattr(session, "weather_data", None))
    messages_df = getattr(session, "race_control_messages", None)
    messages = _serialize_results(messages_df)

    return {
        "year": int(getattr(session.event, "year", session.event.get("EventDate").year)) if hasattr(session, "event") else None,
        "round": int(getattr(session.event, "RoundNumber", 0)) if hasattr(session, "event") else None,
        "event_name": getattr(session.event, "EventName", None) if hasattr(session, "event") else None,
        "circuit_name": getattr(session.event, "OfficialEventName", None) if hasattr(session, "event") else None,
        "session_name": getattr(session, "name", None),
        "date": str(getattr(session, "date", None)),
        "results": results,
        "laps": laps[-500:],
        "weather": weather[-100:],
        "messages": messages[-50:],
    }


# --- App ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    log.info("sidecar starting; cache=%s", CACHE_DIR)
    yield
    try:
        _stop_live()
    except Exception:
        pass


app = FastAPI(title="SLIPSTREAM Sidecar", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
async def health():
    return {"ok": True, "time": dt.datetime.now(dt.timezone.utc).isoformat()}


@app.get("/live/status")
async def live_status():
    info = _is_session_live()
    info["recorder"] = LIVE.snapshot()
    return info


@app.get("/live/timing")
async def live_timing():
    return LIVE.snapshot()


def _run_recorder():
    """Background thread: start FastF1 SignalR client and record messages."""
    try:
        from fastf1.livetiming.client import SignalRClient
    except Exception as e:
        log.error("SignalRClient import failed: %s", e)
        return

    out_path = os.path.join(CACHE_DIR, f"livetiming_{dt.datetime.utcnow():%Y%m%d_%H%M%S}.txt")
    LIVE.client = SignalRClient(filename=out_path)
    LIVE.started_at = dt.datetime.now(dt.timezone.utc)
    LIVE.running = True
    try:
        log.info("SignalR recorder starting → %s", out_path)
        LIVE.client.start()  # blocks until stop
    except Exception as e:
        log.error("recorder crashed: %s", e)
    finally:
        LIVE.running = False


def _stop_live():
    if LIVE.client:
        try:
            LIVE.client.close()
        except Exception:
            pass
    LIVE.client = None


@app.post("/live/start")
async def live_start():
    if LIVE.running:
        return {"started": False, "reason": "already_running"}
    LIVE.thread = threading.Thread(target=_run_recorder, daemon=True)
    LIVE.thread.start()
    await asyncio.sleep(0.5)
    return {"started": True}


@app.post("/live/stop")
async def live_stop():
    _stop_live()
    return {"stopped": True}


@app.get("/session/latest")
async def session_latest():
    """Load the most recent completed session from FastF1."""
    now = dt.datetime.now(dt.timezone.utc)
    year = now.year
    try:
        sched = fastf1.get_event_schedule(year, include_testing=False)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"schedule: {e}")

    # find latest past event
    past = sched[pd.to_datetime(sched["EventDate"]).dt.tz_localize("UTC") <= pd.Timestamp(now)]
    if past.empty:
        # fall back to previous year
        year -= 1
        sched = fastf1.get_event_schedule(year, include_testing=False)
        past = sched

    latest = past.iloc[-1]
    rnd = int(latest["RoundNumber"])

    # Prefer R > SQ > S > Q > FP3 > FP2 > FP1
    for sess_code in ("R", "S", "SQ", "Q", "FP3", "FP2", "FP1"):
        try:
            sess = fastf1.get_session(year, rnd, sess_code)
            return _session_payload(sess)
        except Exception as e:
            log.info("session %s %s %s not available: %s", year, rnd, sess_code, e)
            continue
    raise HTTPException(status_code=404, detail="no-session-available")


@app.get("/session/{year}/{rnd}/{code}")
async def session_specific(year: int, rnd: int, code: str):
    try:
        sess = fastf1.get_session(year, rnd, code.upper())
        return _session_payload(sess)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
