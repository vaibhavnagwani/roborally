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
- Staging deploys from branch `dev`. Frontend is published on port 8000 of the target host by default; backend on port 8081.
- Production deploys from branch `main` to host `se2-e.compute.dtu.dk` (frontend on 3000, backend on 8080 by default).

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
- STAGING_HOST: hostname/IP of staging VPS
- STAGING_SSH_PRIVATE_KEY: private key for SSH to STAGING_HOST
- STAGING_WEB_URL (optional): default is http://$STAGING_HOST:8000
- STAGING_API_URL (optional): default is http://$STAGING_HOST:8081
- STAGING_DB_URL, STAGING_DB_USER, STAGING_DB_PASSWORD (optional)

Production (branch main):
- PRODUCTION_SSH_PRIVATE_KEY: private key for SSH to production host
- PRODUCTION_WEB_URL (optional): default is http://se2-e.compute.dtu.dk:3000
- PRODUCTION_API_URL (optional): default is http://se2-e.compute.dtu.dk:8080

GitLab standard:
- CI_REGISTRY, CI_REGISTRY_IMAGE, CI_REGISTRY_USER, CI_REGISTRY_PASSWORD (provided by GitLab)

## Notes
- Frontend reads `NEXT_PUBLIC_API_BASE`. The CD playbook sets it to `http://backend:8080` for in-network service resolution. External access is via the published port/host.
- If you enable Traefik later, set `enable_traefik=true` with domains and tls_email; then compose will attach labels instead of publishing host ports.
