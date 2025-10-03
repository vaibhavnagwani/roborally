# Architecture Overview

RoboRally is a monorepo with a React/Next.js frontend and a Java/Spring Boot backend.

## Tech Stack
- Frontend: TypeScript 5, Next.js 15 (React 19), ESLint (Flat config)
- Backend: Java 21, Spring Boot 3, Maven
- Database: PostgreSQL 16
- Infra: Docker, Docker Compose v2, Ansible for VPS deploy
- CI/CD: GitLab CI (build, test, scan, deploy, smoke)

## Repository Layout
```
.
├─ frontend/                 # Next.js app
│  ├─ Dockerfile             # multi-stage build -> distroless runtime
│  └─ src/                   # app/, services/, components/, etc.
├─ roborally/roborally/      # Spring Boot app (Maven)
│  ├─ Dockerfile             # multi-stage build -> distroless java runtime
│  └─ src/                   # Java sources
├─ api/                      # API design and docs
├─ infra/
│  ├─ ansible/
│  │  ├─ playbooks/deploy.yml
│  │  └─ templates/docker-compose.yml.j2
│  └─ smoke/                 # simple smoke tests for CD
├─ docs/                     # architecture, pipeline, deployment
└─ docker-compose.yml        # local dev compose (frontend+backend+db)
```

## Service Responsibilities
- Frontend: SSR-enabled Next.js app. Talks to backend via `NEXT_PUBLIC_API_BASE`.
- Backend: REST API for game logic. Provides a test endpoint at `/api/test`.
- DB: Postgres used by backend; in production you can point to an external DB.

## Configuration
- Frontend instance needs `NEXT_PUBLIC_API_BASE` to reach the backend.
- Backend uses standard Spring properties: `SPRING_PROFILES_ACTIVE`, `SPRING_DATASOURCE_*`.

## Build and Runtime
- Frontend image: Node 22 builder -> `gcr.io/distroless/nodejs22-debian12:nonroot` runtime.
- Backend image: Maven builder -> `gcr.io/distroless/java21-debian12:nonroot` runtime.

## Environments
- Staging (branch `dev`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `http://se2-e.compute.dtu.dk:8000`
  - Backend API: `http://se2-e.compute.dtu.dk:8081`
  - Traefik disabled; services use host ports
- Production (branch `main`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `https://se2-e.compute.dtu.dk`
  - Backend API: `https://se2-e.compute.dtu.dk:8080`
  - Traefik enabled with Let’s Encrypt TLS
