# RoboRally CI/CD Pipeline

This document describes the monorepo CI/CD implemented for RoboRally (frontend: Next.js 15, backend: Spring Boot 3).

Pipeline entrypoint: `.gitlab-ci.yml` (includes two files)
- CI: `.gitlab/ci/ci.yml` (build, lint, typecheck, test, Docker build verification)
- CD: `.gitlab/ci/cd.yml` (deploy and smoke tests via Ansible)

## When pipelines run
- Merge Requests (MRs): CI runs (lint/typecheck/test/security). Docker build verification ensures images can be built successfully.
- Branches: `dev` and `main` both run CI. Docker builds are verified but no artifacts are saved.
- Tags: CI runs and tests Docker builds. CD for production is manual on `main` (or optionally on semver tags).

## CD behavior
- Staging (branch `dev`): deploys to `se2-e.compute.dtu.dk` with direct ports
  - Frontend: `http://se2-e.compute.dtu.dk:8000`
  - Backend API: `http://se2-e.compute.dtu.dk:8081`
- Production (branch `main`): deploys to `se2-e.compute.dtu.dk` with direct ports  
  - Frontend: `http://se2-e.compute.dtu.dk` (port 80)
  - Backend API: `http://se2-e.compute.dtu.dk:8080`

## Stages (CI)
1. prepare
2. lint
3. typecheck
4. test
5. build
6. security
7. container_scan (disabled)

## Jobs (high level)
- prepare
  - backend:install — Maven dependency cache
  - frontend:install — npm ci with cache
- lint
  - frontend:lint — ESLint (Flat config, Next.js rules)
- typecheck
  - frontend:typecheck — tsc --noEmit
  - backend:compile — mvn -DskipTests compile
- test
  - backend:test — temporarily runs with `-DskipTests` (see TODO)
- build
  - backend:build-jar — Produces JAR artifact
  - docker:build-test — Tests Docker build for frontend and backend (no artifacts saved)
- security
  - sast, dependency_scanning, secret detection — GitLab-managed templates
- container_scan
  - container_scanning — disabled (no registry)

## Docker image handling
- Images are tested for buildability in CI using `docker:build-test` job (no artifacts saved).
- Ansible deployment clones the Git repository on the target server and builds images directly from source.
- No container registry or image artifacts are required - everything is built fresh from the repository.

## Required CI variables (Settings → CI/CD → Variables)

Staging (branch dev):
- STAGING_SSH_PRIVATE_KEY: private key for SSH to the VM (user with Docker rights)
- Optional overrides (defaults shown):
  - STAGING_HOST = se2-e.compute.dtu.dk
  - STAGING_WEB_URL = http://se2-e.compute.dtu.dk:8000
  - STAGING_API_URL = http://se2-e.compute.dtu.dk:8081

Production (branch main):
- PRODUCTION_SSH_PRIVATE_KEY: private key for SSH to the VM (same VM supported)
- Optional overrides (defaults shown):
  - PRODUCTION_WEB_URL = http://se2-e.compute.dtu.dk
  - PRODUCTION_API_URL = http://se2-e.compute.dtu.dk:8080

## VPN Deployment Notes
Since the deployment target is only accessible via VPN:
- HTTPS/SSL certificates are disabled (Let's Encrypt requires public internet access)
- Traefik is disabled for both staging and production
- Both environments use direct HTTP port publishing
- Frontend reads `NEXT_PUBLIC_API_BASE` from environment variables

## Notes
- Frontend reads `NEXT_PUBLIC_API_BASE`.
  - Staging: `http://se2-e.compute.dtu.dk:8081`
  - Production: `http://se2-e.compute.dtu.dk:8080`
- The deployment process now clones the repository and builds images on the target server, eliminating the need for image artifacts and reducing CI storage requirements.
- All services use HTTP-only communication due to VPN-only network access preventing SSL certificate generation.
