# RoboRally CI/CD Pipeline

This document describes the monorepo CI/CD implemented for RoboRally (frontend: Next.js 15, backend: Spring Boot 3).

Pipeline entrypoint: `.gitlab-ci.yml` (includes two files)
- CI: `.gitlab/ci/ci.yml` (build, lint, typecheck, test, scan, build and push images)
- CD: `.gitlab/ci/cd.yml` (deploy and smoke tests)

## When pipelines run
- Merge Requests (MRs): CI runs (lint/typecheck/test/scans). Image build jobs are skipped on MR to save time.
- Branches: `dev` and `main` both run CI. Images are built and pushed for these branches.
- Tags: CI runs and builds images tagged `:vX.Y.Z` if the tag follows semver. CD does not deploy on tags.

## CD behavior
- Staging (branch `dev`): deploys to `se2-e.compute.dtu.dk` with direct ports
  - Frontend: `http://se2-e.compute.dtu.dk:8000`
  - Backend API: `http://se2-e.compute.dtu.dk:8081`
- Production (branch `main`): deploys to `se2-e.compute.dtu.dk` with HTTPS via Traefik
  - Frontend: `https://se2-e.compute.dtu.dk`
  - Backend API: `https://se2-e.compute.dtu.dk:8080`

## Stages (CI)
1. prepare
2. lint
3. typecheck
4. test
5. build
6. security (SAST, Dependency Scan, Secret Detection)
7. container_scan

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
  - backend:test — mvn test, JUnit reports exported
- build
  - backend:build-jar — Produces JAR artifact
  - frontend:docker:build — Docker build+push to GitLab registry, tags: :sha, :branch, optional :vX.Y.Z
  - backend:docker:build — Docker build+push to GitLab registry, tags: :sha, :branch, optional :vX.Y.Z
- security
  - sast, dependency_scanning, secret detection — GitLab-managed templates
- container_scan
  - container_scanning — scans pushed container images (non-blocking for now)

## Docker image tags
- :<commit_sha> — CI traceability
- :<branch-slug> — e.g. dev, main
- :vX.Y.Z — on semver tags

## CI variables to configure (Settings → CI/CD → Variables)

Staging (branch dev):
- STAGING_SSH_PRIVATE_KEY: private key for SSH to staging host
- Optional overrides (defaults shown):
  - STAGING_HOST = se2-e.compute.dtu.dk
  - STAGING_WEB_URL = http://se2-e.compute.dtu.dk:8000
  - STAGING_API_URL = http://se2-e.compute.dtu.dk:8081

Production (branch main):
- PRODUCTION_SSH_PRIVATE_KEY: private key for SSH to production host
- Optional overrides (defaults shown):
  - PRODUCTION_WEB_URL = https://se2-e.compute.dtu.dk
  - PRODUCTION_API_URL = https://se2-e.compute.dtu.dk:8080

GitLab standard:
- CI_REGISTRY, CI_REGISTRY_IMAGE, CI_REGISTRY_USER, CI_REGISTRY_PASSWORD (provided by GitLab)

## Notes
- Frontend reads `NEXT_PUBLIC_API_BASE`.
  - Staging: set to `STAGING_API_URL` (default http://se2-e.compute.dtu.dk:8081)
  - Production: set to `PRODUCTION_API_URL` (default https://se2-e.compute.dtu.dk:8080)
- If you later enable Traefik for staging, switch `enable_traefik` to true and remove host port publishing in the compose template.
