# SLIPSTREAM — F1 Command Center

A comprehensive, live, beautifully dark Formula 1 dashboard. Built with Next.js 15, TypeScript, Tailwind, and a Python (FastF1) sidecar for live-timing data.

- **Jolpica (Ergast)** — full historical + current schedule, results, standings, drivers, constructors, seasons back to 1950.
- **OpenF1** — driver headshots from the F1.com CDN (free tier).
- **FastF1 sidecar** — live timing + post-session telemetry, weather, race control.
- **Autosport + Motorsport.com RSS** — paddock news bulletin.
- Zero mock data.

## One-command boot

```bash
npm install
npm run dev
```

Then open **http://localhost:3000**.

`npm run dev` runs Next.js (:3000) **and** the FastF1 sidecar (:8000) concurrently. The sidecar auto-bootstraps on first launch — it creates its Python `.venv` and installs requirements (FastF1 + FastAPI + pandas + numpy, ~30–60s the first time only). The `/live` page shows a live "booting" indicator that auto-refreshes when the sidecar comes up.

Requires Python 3 on your PATH. If Python isn't available, Next.js still runs — only `/live` depends on the sidecar.

## Alternate flags

```bash
npm run dev:web-only    # just Next.js, no sidecar
npm run dev:sidecar     # just the sidecar (for debugging)
```

Override the sidecar port via `SIDECAR_PORT=8001 npm run dev`. Point the Next app at a different sidecar URL via `SIDECAR_URL=http://host:8000` in `.env.local`.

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
