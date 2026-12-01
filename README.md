# OpsScale AI

OpsScale AI is a portfolio project for infrastructure intelligence. The current milestone adds a NestJS API, PostgreSQL persistence, hashed-password account creation, signed HTTP-only sessions, per-user project ownership, runtime input validation and server-side Gemini requests. AWS discovery and real deployment execution are not implemented yet; prototype screens label their simulated or unavailable data.

## Architecture

```mermaid
flowchart LR
  Browser[React + TypeScript] -->|same-origin /api, HTTP-only session| API[NestJS API]
  API --> DB[(PostgreSQL via Prisma)]
  API -->|server-side key| Gemini[Gemini API]
  API -. next milestone: read-only .-> AWS[AWS APIs]
  API -. next milestone: workflow metadata .-> GH[GitHub Actions]
```

## Requirements

- Node.js 22 or newer
- Docker Compose (for local PostgreSQL)
- A Gemini API key only if you want to use AI features

## Local setup

```bash
docker compose up -d postgres
cp server/.env.example server/.env
# Replace JWT_SECRET with a random value of at least 32 characters.
npm --prefix server install
npm run db:generate
npm run db:migrate
```

Run the API and web app in separate terminals:

```bash
npm run api:dev
npm run dev
```

The web app is served on `http://localhost:3000`; the API is on `http://localhost:4000` and is proxied under `/api`. API authentication uses an eight-hour, signed, HTTP-only, SameSite=Strict cookie. Passwords are hashed with bcrypt. Never put `GEMINI_API_KEY` in a `VITE_*` variable or frontend config; it belongs only in `server/.env` or the deployment secret manager.

Use `DEMO_MODE=true` only for a clearly identified public demo. Demo access is disabled by default. The database persists projects and settings; infrastructure observations, deployment history and recommendation execution remain unavailable until their integrations are built.

## Checks

```bash
npm run build
npm run api:build
npm run api:test
```

API unit tests cover scaling-policy validation and signed-session checks. Database-backed ownership and browser-flow tests still need to be added before calling this production-ready.

## Screenshots

See `Public/Screenshots/` for the original prototype captures.
