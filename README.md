# OpsScale AI

> Status: Active prototype — frontend demo. This is a React/TypeScript interface prototype, not a production deployment platform.

OpsScale AI explores how a deployment and infrastructure planning workflow could look. The prototype includes landing, authentication, onboarding, dashboard, project, monitoring, pipeline, AI advisor, documentation, feature, and script-generation screens. AI interactions are implemented in `services/geminiService.ts`; `services/mockBackend.ts` provides mock data where no backend is configured.

## Live demo

[View the deployed prototype](https://ops-scale-ai.vercel.app)

## Architecture

```mermaid
flowchart LR
  User --> ViteApp[Vite + React UI]
  ViteApp --> Router[React Router pages]
  Router --> Advisor[AI advisor view]
  Router --> Scripts[Script generator]
  Advisor --> Gemini[Gemini API service]
  Scripts --> Gemini
  Router --> Mock[Mock backend data]
```

## Features

- Landing, sign-in, sign-up, and password-recovery screens
- Project selection and new-project workflow
- Dashboard, monitoring, and CI/CD pipeline views
- AI advisor and deployment script generation concepts
- responsive Tailwind-based interface components

## Getting started

```bash
npm install
npm run dev
```

Configure Gemini access with the environment variables named in `vite.config.ts`. Do not commit real keys.

## Screenshots

![Landing page](Public/Screenshots/Landing%20Page.png)
![Overview](Public/Screenshots/Overview.png)
![Monitoring](Public/Screenshots/Monitoring.png)
![AI advisor](Public/Screenshots/AI%20Advisor.png)
![CI/CD pipeline](Public/Screenshots/CI%3ACD%20Pipeline.png)
![Script generator](Public/Screenshots/Script%20Gen.png)

## Repository scope

This repository contains the frontend prototype and a duplicate `vite-project/` scaffold that is being removed. It does not include a production backend, deployment orchestrator, or live infrastructure controls.

Built by [Aaron James](https://www.linkedin.com/in/aaron-james-9703a6388/).
