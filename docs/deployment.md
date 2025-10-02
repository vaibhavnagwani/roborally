# Deployment (Ansible + Docker Compose)

This repo ships an Ansible playbook to deploy the monorepo (frontend + backend) onto a VPS with Docker and Docker Compose v2 installed.

Playbook: `infra/ansible/playbooks/deploy.yml`
Template: `infra/ansible/templates/docker-compose.yml.j2`

## Prerequisites on the VPS
- Docker Engine 24+ with docker compose v2 plugin installed and running
- zstd for decompressing `.tar.zst` image archives
- Python 3 for Ansible modules
- Deploy user must be in the `docker` group (no sudo required)
- SSH key-based authentication configured for the deploy user
- Open firewall ports:
  - Staging: 8000 (frontend), 8081 (backend)
  - Production: 80 (LE HTTP challenge), 443 (frontend HTTPS), 8080 (backend HTTPS)

The playbook includes preflight checks that will fail fast if any requirements are missing.

## Environments
- Staging (branch `dev`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `http://se2-e.compute.dtu.dk:8000`
  - Backend API: `http://se2-e.compute.dtu.dk:8081`
  - Traefik: disabled; services are published directly on host ports
- Production (branch `main`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `https://se2-e.compute.dtu.dk`
  - Backend API: `https://se2-e.compute.dtu.dk:8080`
  - Traefik: enabled with Let’s Encrypt TLS; cert email default `admin@se2-e.compute.dtu.dk`

## Variables
The CI populates these via GitLab CI variables and passes them to Ansible. You can also run locally using `--extra-vars`.

Required by playbook:
- env: `staging` or `production`
- tag_sha: short commit SHA used to tag local images
- frontend_tar: path to compressed frontend image (artifact, `.tar.zst`)
- backend_tar: path to compressed backend image (artifact, `.tar.zst`)
- enable_traefik: `false` for staging; `true` for production
- frontend_backend_url: URL the frontend uses to reach the backend API
  - Staging: `http://se2-e.compute.dtu.dk:8081`
  - Production: `https://se2-e.compute.dtu.dk:8080`
- spring_profiles_active: usually `production`
- frontend_port, backend_port: explicit host ports when Traefik is disabled (staging)

Note: No container registry is required. Images are built in CI and shipped as artifacts to the deploy job, which uploads them to the VM and loads them with `docker load`.

## Example manual runs (no registry)

Staging (dev): direct ports, no Traefik
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                tag_sha=<SHORT_SHA> \
                frontend_tar=infra/artifacts/frontend-<SHORT_SHA>.tar.zst \
                backend_tar=infra/artifacts/backend-<SHORT_SHA>.tar.zst \
                enable_traefik=false \
                frontend_port=8000 backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): Traefik + HTTPS on same domain
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                tag_sha=<SHORT_SHA> \
                frontend_tar=infra/artifacts/frontend-<SHORT_SHA>.tar.zst \
                backend_tar=infra/artifacts/backend-<SHORT_SHA>.tar.zst \
                enable_traefik=true frontend_domain=se2-e.compute.dtu.dk \
                tls_email=admin@se2-e.compute.dtu.dk \
                frontend_backend_url=https://se2-e.compute.dtu.dk:8080 \
                spring_profiles_active=production"
```

## Resulting services
- Backend (Spring Boot):
  - Staging: published on `http://se2-e.compute.dtu.dk:8081`
  - Production: via Traefik on `https://se2-e.compute.dtu.dk:8080`
- Frontend (Next.js):
  - Staging: published on `http://se2-e.compute.dtu.dk:8000`
  - Production: via Traefik on `https://se2-e.compute.dtu.dk`
- Optional Postgres DB: only created when `db_url` is not provided

## Smoke tests
After deployment, the CI runs:
- `infra/smoke/smoke_backend.sh <API_URL>` (checks `/api/test` and a 2xx/3xx/4xx root response)
- `infra/smoke/smoke_frontend.sh <WEB_URL>` (lands on `/` and checks the page contains "Robo Rally")
