# PRD: WNBA Analytics Dashboard
**Owner:** Tanya Nair  
**Status:** Scoping  
**Last Updated:** 2026-06-28  
**Target Launch:** TBD  
**Subdomain:** `wnba.t-nair.github.io` (or `wnba.t-nair.dev`)

---

## 1. Overview

A personal WNBA analytics dashboard hosted on a dedicated subdomain. The dashboard surfaces live scores, conference standings, team-level advanced analytics, and a client-side live win prediction model — built for fans and analysts who want data-first, no-noise access to WNBA statistics.

This is a personal project and portfolio piece. It is not a commercial product.

---

## 2. Goals

- Surface live WNBA game data (scores, standings) in a clean, fast, typographic interface
- Provide advanced team analytics (eFG%, pace, ORTG/DRTG, Net Rating) not easily accessible on free dashboards
- Ship a live win probability model running entirely client-side
- Match the aesthetic of `t-nair.github.io` — minimal, monospaced, information-dense without visual noise
- Serve as a portfolio demonstration of full-stack data engineering + frontend design

---

## 3. Non-Goals (V1)

- Player-level stats or player profile pages
- Play-by-play feeds
- Mobile-first optimization (desktop-first, responsive later)
- Historical season archive views
- Team profile pages
- Betting odds or fantasy integrations

---

## 4. Users

Primary user: the builder (personal project). Secondary: anyone who finds it via the portfolio — likely developers, sports analytics enthusiasts, WNBA fans.

---

## 5. Design Principles

| Principle | Description |
|-----------|-------------|
| **Typographic** | Monospaced font throughout (`iA Writer Mono` or `Courier Prime`). Data lives in tables and tight grids, not cards with rounded corners. |
| **Color discipline** | Near-black or off-white background. One accent color for live indicators and highlights only (candidate: `#00E5A0` mint, or WNBA orange). |
| **No chrome** | No gradients, decorative flourishes, or sports-app UI patterns. Sparse nav — four links, same pattern as main site. |
| **Information density** | More data per pixel than ESPN. Less decoration per pixel than anything. |
| **Dark mode** | Dashboard flips to dark (unlike main site) — signals it's a separate, focused tool. |

---

## 6. Site Structure

```
wnba.t-nair.github.io/
├── /                → Today View (live scoreboard + compact standings)
├── /standings       → Full conference standings table
├── /analytics       → Team advanced stats (eFG%, Pace, ORTG, DRTG, Net Rating)
└── /predict         → Live win probability model
```

Four routes. One thin top nav bar. No sidebar, no footer clutter.

---

## 7. Features

### 7.1 Live Scoreboard
**Route:** `/`  
**Data source:** ESPN public API (`site.api.espn.com/apis/site/v2/sports/basketball/wnba/scoreboard`)  
**Poll interval:** Every 30 seconds during game windows (10:00 AM – 11:00 PM PT); static otherwise

**Game card states:**

| State | Display |
|-------|---------|
| Live | Teams, score, quarter, clock, live dot indicator |
| Scheduled | Teams, tip-off time, model win probability |
| Final | Teams, final score, winner name bolded |

**Behavior:**
- All of today's games shown in a horizontal strip or tight vertical list
- No click-through in V1 (cards are display-only)
- Timestamps shown in user's local time

---

### 7.2 Standings Table
**Route:** `/standings` (compact version also on `/`)  
**Data source:** ESPN API  

**Columns:** Team · W · L · PCT · Last 10 · Home · Away · Streak  
**Layout:** Two columns — Eastern Conference / Western Conference side by side  
**Interaction:** Rows are static in V1; click-through to team page deferred to V2  
**Style:** Monospaced table, subtle horizontal dividers only, no zebra striping

---

### 7.3 Advanced Analytics
**Route:** `/analytics`  
**Data source:** `stats.wnba.com` internal API, accessed via a lightweight Vercel Edge Function proxy (required to bypass CORS)

**Metrics displayed (team-level):**

| Metric | Description |
|--------|-------------|
| eFG% | Effective Field Goal Percentage |
| TS% | True Shooting Percentage |
| Pace | Possessions per 40 minutes |
| ORTG | Offensive Rating (points per 100 possessions) |
| DRTG | Defensive Rating (points allowed per 100 possessions) |
| Net Rating | ORTG − DRTG |

**Interactions:**
- All columns sortable (ascending / descending)
- Small sparkline next to Net Rating showing 5-game rolling trend
- Sparkline data sourced from wehoop historical dataset (rebuilt nightly via GitHub Action)

**Why this matters:** Team-level advanced stats are not cleanly surfaced on any free WNBA dashboard. This is the primary analytical differentiator of the project.

---

### 7.4 Live Win Prediction Model
**Route:** `/predict`  
**Compute:** Client-side only — no backend inference required

**Model inputs:**

| Input | Source |
|-------|--------|
| Current score differential | ESPN live scoreboard |
| Quarter + time remaining | ESPN live scoreboard |
| Home / away flag | ESPN live scoreboard |
| Season Net Rating differential | Analytics dataset (pre-loaded) |

**Output:** Win probability bar (0–100%) per team, updating every 30 seconds alongside live score.

**V1 implementation:** Logistic regression with coefficients pre-trained on wehoop historical WNBA game data, serialized to a bundled `coefficients.json`. Inference runs in ~10 lines of JS.

**V1 fallback:** If no live games are in progress, the page shows a probability simulator — user inputs a hypothetical score/quarter and sees the model output. Keeps the page useful on off-days.

**V2 upgrade path:** Retrain model end-of-season with full 2026 data; add play-by-play momentum features.

---

## 8. Component Map

```
App
├── NavBar
├── TodayView (route: /)
│   ├── ScoreboardStrip
│   │   └── GameCard [× n]  — states: live / final / scheduled
│   └── StandingsTable (compact)
├── StandingsPage (route: /standings)
│   └── ConferenceTable [× 2]
├── AnalyticsPage (route: /analytics)
│   ├── TeamStatsTable (sortable, TanStack Table)
│   └── NetRatingSparklines (Recharts)
└── PredictPage (route: /predict)
    ├── LiveGameSelector
    ├── WinProbBar (Recharts, 30s poll)
    └── SimulatorForm (fallback, no live games)
```

---

## 9. Data Architecture

```
ESPN Public API ──────────────────────────────────► browser
                                                    (direct fetch, no proxy, no key)

stats.wnba.com ──► Vercel Edge Function (proxy) ──► browser
                   (bypasses CORS, ~15 lines)

wehoop historical ──► GitHub Action (nightly) ──► static JSON in repo ──► browser
                      rebuilds season dataset         (bundled at build time)

Win model ──► coefficients.json (bundled) ──► client-side inference
              trained offline on wehoop data    (no runtime model server)
```

**Key constraint:** No secrets or API keys required for any V1 data source. ESPN API is open. stats.wnba.com proxy runs on Vercel free tier. wehoop data is pulled from sportsdataverse public GitHub releases.

---

## 10. Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | React + Vite | Fast builds, deploys to GitHub Pages or Vercel |
| Routing | React Router v6 | Four-route SPA |
| Charts | Recharts | Win prob bar, sparklines; familiar stack |
| Tables | TanStack Table | Sortable advanced stats table |
| Styling | Raw CSS variables, no framework | Matches main site aesthetic; full control over monospaced layout |
| Proxy | Vercel Edge Function | CORS bypass for stats.wnba.com; free hobby tier |
| Data pipeline | Python + GitHub Actions | Nightly wehoop pull → static JSON |
| Deployment | Vercel (subdomain) or GitHub Pages | Free, fast, CI/CD on push |
| Model training | Python (scikit-learn offline) | Serialize coefficients → JSON → JS inference |

---

## 11. Data Sources

| Source | Used For | Auth | Reliability |
|--------|----------|------|-------------|
| ESPN public API (`site.api.espn.com`) | Live scores, schedules, standings | None | High (stable for years; undocumented but community-maintained) |
| `stats.wnba.com` internal API | Advanced team analytics | None (CORS-blocked → proxy) | High (official source) |
| wehoop / sportsdataverse | Historical game data for model training + sparklines | None (public GitHub releases) | Medium (ESPN-scraped; occasional gaps) |

---

## 12. Phased Roadmap

### V1 — Core Dashboard
- [ ] Vite + React project setup, Vercel deploy, subdomain config
- [ ] ESPN API integration: live scoreboard, standings
- [ ] Vercel proxy for stats.wnba.com
- [ ] Advanced analytics page (team-level, sortable)
- [ ] Win probability model: train offline, serialize coefficients, wire up client-side inference
- [ ] Live game selector + win prob bar on `/predict`
- [ ] Simulator fallback for off-days
- [ ] Nightly GitHub Action for wehoop data refresh
- [ ] Design pass: monospaced type, dark mode, accent color, NavBar

### V2 — Depth
- [ ] Player stats leaderboard (BallDontLie or stats.wnba.com player endpoints)
- [ ] Team profile pages (season log, stat splits)
- [ ] Mobile responsive pass
- [ ] Model retrain with full 2026 season data
- [ ] Expansion team tracker (Toronto Tempo / Portland Fire first-season view)

### V3 — Analytics
- [ ] Play-by-play momentum features in win model
- [ ] Conference race animated bubble chart
- [ ] Win probability shift chart (quarter-by-quarter for completed games)

---

## 13. Open Questions

| Question | Status |
|----------|--------|
| Subdomain: `wnba.t-nair.github.io` vs `wnba.t-nair.dev`? | Open |
| Accent color: mint `#00E5A0` (Echobird palette) or WNBA orange? | Open |
| Model training: logistic regression only, or also try XGBoost offline? | Open |
| Stats.wnba.com endpoint stability — need to verify current season works | To verify before build |
| GitHub Actions vs manual data refresh for wehoop pipeline? | Open |
