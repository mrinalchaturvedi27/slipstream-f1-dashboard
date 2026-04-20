# SLIPSTREAM — F1 Command Center

A comprehensive, live, beautifully dark Formula 1 dashboard. Built with Next.js 15, TypeScript, Tailwind, and a Python (FastF1) sidecar for live-timing data.

- **Jolpica (Ergast)** — full historical + current schedule, results, standings, drivers, constructors, seasons back to 1950.
- **OpenF1** — driver headshots from the F1.com CDN (free tier).
- **FastF1 sidecar** — live timing + post-session telemetry, weather, race control.
- **Autosport + Motorsport.com RSS** — paddock news bulletin.
- Zero mock data.

## One-command boot

```bash
npm run setup     # installs Node deps + creates sidecar venv + installs Python deps
npm run dev:all   # runs Next.js (:3000) and the FastF1 sidecar (:8000) together
```

Then open **http://localhost:3000**.

If you only want the Next.js app (no live page data), `npm run dev` is enough — the Live page degrades gracefully with a clear "sidecar offline" message.

## Manual setup (if you prefer)

```bash
# Next.js
npm install
npm run dev                     # :3000

# Sidecar (separate terminal)
cd sidecar
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000    # :8000
```

Then add `SIDECAR_URL=http://localhost:8000` to `.env.local` (or copy `.env.local.example`).

## Pages

| Route | What |
| --- | --- |
| `/` | Home — next-race hero, session schedule, stat grid, standings snapshot, last-race podium, upcoming rounds |
| `/live` | Live timing room (FastF1 sidecar) with graceful idle state + next-session countdown |
| `/schedule` | Full season calendar with sprint markers, session times, next-up highlight |
| `/standings` | Drivers + Constructors side-by-side with gap calculations |
| `/drivers` | Grid of driver cards with real portraits and giant number overlays |
| `/drivers/[id]` | Full driver profile: career totals, season-by-season, recent races |
| `/races` | Past vs. upcoming rounds |
| `/races/[season]/[round]` | Race classification, sprint, qualifying, pole & fastest-lap headlines |
| `/history` | Era-grouped season browser back to 1950 |
| `/history/[season]` | Champion, full standings, race calendar for any past season |
| `/news` | Latest Autosport + Motorsport.com headlines |

## Project layout

```
dashboard/
├── src/
│   ├── app/            # Next.js App Router routes (one folder per page)
│   ├── components/
│   │   ├── layout/     # Sidebar, TopBar, Ticker
│   │   └── ui/         # Badge, PositionPill, DriverAvatar, TeamBadge, Countdown, Stat, ...
│   └── lib/
│       ├── api.ts      # Jolpica/Ergast client
│       ├── images.ts   # OpenF1-based driver headshot lookup
│       ├── news.ts     # RSS parser
│       ├── sidecar.ts  # FastF1 sidecar client
│       ├── teams.ts    # Team colour palette + flag helpers
│       └── types.ts    # Ergast response types
├── sidecar/
│   ├── main.py         # FastAPI + FastF1
│   ├── requirements.txt
│   └── README.md       # endpoint reference
├── next.config.ts      # allowlists F1 / Wikipedia image hosts
└── package.json        # dev:all, setup, setup:sidecar scripts
```

## Data sources explained

- **Jolpica** (successor to Ergast) covers everything historical and the current calendar. 100% free, no auth. All non-live pages read from it directly.
- **OpenF1 free tier** is historical-only, so we use it *only* for the publicly available driver-headshot CDN URLs — not for live data. (OpenF1's live tier costs €9.90/mo.)
- **FastF1** is a Python library; it runs in a sidecar so the Next.js app can call it over HTTP. Its `SignalRClient` connects to F1's official live-timing relay during active sessions.
- **News RSS**: Autosport and Motorsport.com publish open RSS feeds; we parse and timeline them server-side.

## Tech choices

- **Next.js 15** with Turbopack for fast dev
- **Tailwind v4** with CSS custom properties for theming (`--accent`, team colours, etc.)
- **Framer Motion** for tasteful transitions
- **Radix primitives** for accessible interactions
- **Inter** / **JetBrains Mono** / **Orbitron** — readability + monospace for timing + F1-esque display face

## Commits

This repo commits under author `mrinal chaturvedi <mrinalchaturvedi27@users.noreply.github.com>`.
