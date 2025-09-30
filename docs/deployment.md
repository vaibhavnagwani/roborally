# Deployment (Ansible + Docker Compose)

This repo ships an Ansible playbook to deploy the monorepo (frontend + backend) onto a VPS with Docker and Docker Compose v2 installed.

Playbook: `infra/ansible/playbooks/deploy.yml`
Template: `infra/ansible/templates/docker-compose.yml.j2`

## Prerequisites on the VPS
- Docker Engine 24+
- Docker Compose v2 (comes with Docker CLI 20.10+)
- A user with SSH access and permission to manage Docker (root or in the `docker` group)
- Open firewall ports:
  - Staging: 8000 (frontend), 8081 (backend)
  - Production: 80 (LE HTTP challenge), 443 (frontend HTTPS), 8080 (backend HTTPS)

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
The CI populates these via GitLab CI variables, but you can run manually using `--extra-vars`:

- frontend_image: e.g. `registry.gitlab.com/group/roborally/frontend`
- backend_image: e.g. `registry.gitlab.com/group/roborally/backend`
- tag: image tag to deploy (e.g., `dev`, commit SHA)
- env: `staging` or `production`
- registry: e.g. `registry.gitlab.com`
- registry_user, registry_password
- frontend_backend_url: URL the frontend uses to reach the backend API
  - Staging: `http://se2-e.compute.dtu.dk:8081`
  - Production: `https://se2-e.compute.dtu.dk:8080`
- spring_profiles_active: usually `production`
- db_url, db_user, db_password (optional). If omitted, a local Postgres container is created.
- enable_traefik: `false` for staging; `true` for production
  - When `true`: set `frontend_domain` (and optionally `tls_email`)
- frontend_port, backend_port: explicit host ports when Traefik is disabled

## Example manual runs

Staging (dev): direct ports, no Traefik
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                frontend_image=REGISTRY/roborally/frontend \
                backend_image=REGISTRY/roborally/backend \
                tag=dev registry=REGISTRY registry_user=USER registry_password=PASS \
                enable_traefik=false \
                frontend_port=8000 backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): Traefik + HTTPS on same domain
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                frontend_image=REGISTRY/roborally/frontend \
                backend_image=REGISTRY/roborally/backend \
                tag=main registry=REGISTRY registry_user=USER registry_password=PASS \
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
