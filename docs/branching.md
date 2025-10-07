# Branching, Merge, and Release Policy

## Branches
- `main`: production-ready. Deployed to production.
- `dev`: integration branch for the next release. Deployed to staging.
- `feat/*`: feature development branches off `dev`.
- `hotfix/*`: urgent fixes branched off `main`.

## Merge rules
- Protect `main` and `dev` in GitLab (Settings → Repository → Protected Branches)
- Require at least 1 approval on merge requests
- Require pipeline to pass before merging

## Naming conventions
- Features: `feat/<short-summary>`
- Hotfixes: `hotfix/<short-summary>`

## Versioning & Releases
- Semantic version tags on `main`: `vX.Y.Z`
- CI tags images with `:vX.Y.Z` on release tags

## CI/CD mapping
- Commits to `dev` → CI runs; images built; deploy to staging (frontend on port 8000)
- Commits to `main` → CI runs; images built; deploy to production (`se2-e.compute.dtu.dk`)
- Merge requests (MRs) → CI runs (lint/typecheck/test/scan); docker image build jobs are skipped to save time
