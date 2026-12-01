# OpsScale AI

OpsScale AI is a portfolio project for infrastructure intelligence. The current milestone adds a NestJS API, PostgreSQL persistence, hashed-password account creation, signed HTTP-only sessions, per-user project ownership, runtime input validation, server-side Gemini requests and authenticated read-only AWS inventory discovery. Real deployment execution is not implemented; prototype screens label simulated or unavailable data.

## Architecture

```mermaid
flowchart LR
  Browser[React + TypeScript] -->|same-origin /api, HTTP-only session| API[NestJS API]
  API --> DB[(PostgreSQL via Prisma)]
  API -->|server-side key| Gemini[Gemini API]
  API -->|read-only inventory| AWS[AWS EC2, ECS and Lambda APIs]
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

Use `DEMO_MODE=true` only for a clearly identified public demo. Demo access is disabled by default. The database persists projects and settings. `GET /api/projects/:id/aws/discovery` returns a bounded EC2/ECS/Lambda inventory snapshot for an owned AWS project. The API uses the AWS SDK default credential chain (prefer an attached IAM role in hosted environments); it does not accept AWS keys from the browser or store credentials in the database. Configure read-only permissions for `ec2:DescribeInstances`, `ecs:ListClusters`, and `lambda:ListFunctions`. Discovery reports missing credentials, denied permissions, and other AWS failures as status values without exposing provider error text. Metrics, deployment history, recommendations, and all infrastructure changes remain outside this read-only milestone.

## Checks

```bash
npm run build
npm run api:build
npm run api:test
```

API unit tests cover scaling-policy validation and signed-session checks. Database-backed ownership and browser-flow tests still need to be added before calling this production-ready.

## Screenshots

See `Public/Screenshots/` for the original prototype captures.
