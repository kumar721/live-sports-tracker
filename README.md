# PulseScore — Live Sports Tracker

Follow your favorite teams across **16 sports categories · 18 leagues** with real-time live scores, schedules, standings, and player stats. Built with **Next.js App Router**, **ESPN Public Sports API** (with automatic real-time simulation fallback), **Server-Sent Events (SSE)**, **PostgreSQL**, and **session-based authentication**.

## Sports Categories Included

Cricket (IPL) · Kabaddi (PKL) · Volleyball (VNL) · Badminton (BWF) · Table Tennis (WTT) · Football / Soccer (EPL & UCL) · Basketball (NBA & WNBA) · Field Hockey (FIH) · Ice Hockey (NHL) · Rugby (International Test) · American Football (NFL) · Baseball (MLB) · Formula 1 (F1) · MMA (UFC) · Tennis (ATP) · Golf (PGA)

## Zero-Command Cloud Deploy (From GitHub)

PulseScore automatically creates its PostgreSQL tables and seeds all 18 leagues, teams, players, games, and demo account on the **very first request** via [ensure-db.ts](src/db/ensure-db.ts) — no manual `npm run db:setup` required after deploying.

### Option 1: Railway (Recommended for Persistent SSE + Postgres)
Included config: [`railway.json`](railway.json)
1. Push this repo to GitHub.
2. Create a new project on Railway → **Deploy from GitHub repo**.
3. Add a **PostgreSQL** service in the same project and link `DATABASE_URL`.
4. Set `SPORTS_API_PROVIDER=auto` and `AUTH_SECRET` (random string). Deploy!

### Option 2: Render Blueprint (1-Click Web Service + Postgres)
Included config: [`render.yaml`](render.yaml)
1. Push this repo to GitHub.
2. On Render → **New → Blueprint** → select your GitHub repo.
3. Render automatically provisions `pulsescore-db` (PostgreSQL), wires `DATABASE_URL`, generates `AUTH_SECRET`, builds, and starts the app.

### Option 3: Vercel + Neon / Supabase
Included config: [`vercel.json`](vercel.json)
1. Push this repo to GitHub.
2. Import the repo into Vercel and attach a **Neon** or **Supabase** PostgreSQL database.
3. Set `DATABASE_URL`, `SPORTS_API_PROVIDER=auto`, and `AUTH_SECRET` (plus `DATABASE_SSL=true` if your provider doesn't include `?sslmode=require`).

## Local Development

```powershell
# 1. Start the project-local PostgreSQL cluster (port 5433)
npm run db:start

# 2. Optional: initialize & seed manually (also runs automatically on first request!)
npm run db:setup

# 3. Start Next.js dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Account

- **Email:** `demo@pulsescore.app`
- **Password:** `DemoPass123!`

(Or click **"Try Demo Account"** on `/login`.)

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | PostgreSQL connectivity, league/game counts & Sports API sync status |
| `GET` | `/api/games` | List games (`league`, `status`, `favoritesOnly`) |
| `GET` | `/api/games/[id]` | Game Center detail + play-by-play feed |
| `GET` | `/api/games/stream` | Real-time Server-Sent Events (SSE) stream |
| `POST` | `/api/games/sync` | Sync from ESPN API or trigger a live play (`{ mode: "tick" }`) |
| `GET` | `/api/teams` | List teams (`league`) |
| `GET` | `/api/standings` | Conference/league standings (`league`) |
| `GET` | `/api/players` | Player stats directory (`league`, `teamId`, `search`, `position`) |
| `POST` | `/api/auth/register` | Create user account + session |
| `POST` | `/api/auth/login` | Sign in + create DB session cookie |
| `POST` | `/api/auth/logout` | Revoke session + clear cookie |
| `GET` | `/api/auth/me` | Current user, favorites & unread alert count |
| `PATCH` | `/api/auth/profile` | Update display name / favorite league / timezone |
| `GET/POST` | `/api/favorites` | List or save favorite teams |
| `DELETE` | `/api/favorites/[teamId]` | Remove a favorite team |
| `GET/PATCH` | `/api/notifications` | List alerts, mark read, update preferences |
