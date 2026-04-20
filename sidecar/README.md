# FastF1 Sidecar

Python service that wraps [FastF1](https://github.com/theOehrly/Fast-F1) and exposes it over HTTP so the Next.js dashboard can serve live and deep-telemetry data.

## Why a sidecar?

FastF1 is Python-only. The Next.js app calls this service for anything FastF1 provides — live timing during active sessions, and rich post-session telemetry (laps, sectors, tyres, weather, race-control messages).

## Run

```bash
cd sidecar
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Then set in the Next.js app (`.env.local` in the repo root):

```
SIDECAR_URL=http://localhost:8000
```

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | liveness |
| GET | `/live/status` | is a session currently live |
| GET | `/live/timing` | latest recorded live-timing snapshot |
| POST | `/live/start` | start the SignalR recorder (only useful during a live session) |
| POST | `/live/stop` | stop the recorder |
| GET | `/session/latest` | most-recent completed session (results + laps + weather) |
| GET | `/session/{year}/{round}/{code}` | specific session (R, Q, S, SQ, FP1, FP2, FP3) |

## Live limitations

FastF1's `SignalRClient` only receives real-time data when F1 is actively broadcasting the live-timing feed (during a race weekend). Outside of a session the sidecar falls back to `/session/latest`.
