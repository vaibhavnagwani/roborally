# Deployment (Ansible + Docker Compose)

This repo ships an Ansible playbook to deploy the monorepo (frontend + backend) onto a VPS with Docker and Docker Compose v2 installed.

Playbook: `infra/ansible/playbooks/deploy.yml`
Template: `infra/ansible/templates/docker-compose.yml.j2`

## Prerequisites on the VPS
- Docker Engine 24+
- Docker Compose v2 (comes with Docker CLI 20.10+)
- A user with SSH access and permission to manage Docker (root or in the `docker` group)

Optional, if using Traefik with TLS:
- Public DNS for your `frontend_domain` and `backend_domain`

## Variables
The CI populates these via GitLab CI variables, but you can run manually using `--extra-vars`:

- frontend_image: e.g. `registry.gitlab.com/group/roborally/frontend`
- backend_image: e.g. `registry.gitlab.com/group/roborally/backend`
- tag: image tag to deploy (e.g., `develop`, commit SHA, or `v1.2.3`)
- env: `staging` or `production`
- registry: e.g. `registry.gitlab.com`
- registry_user, registry_password
- frontend_backend_url: URL used by the frontend to reach the backend
  - If containers share a network on the same host, this can be `http://backend:8080`
  - If routed via Traefik, this can be the external API URL (e.g., `https://api.example.com`)
- spring_profiles_active: usually `production`
- db_url, db_user, db_password (optional). If omitted, a local Postgres container is created.
- enable_traefik (optional, default false). If true also set `frontend_domain`, `backend_domain`, `tls_email`.

## Example manual run
```bash
ansible-playbook -i "vps.example.com," infra/ansible/playbooks/deploy.yml \
  --extra-vars "frontend_image=registry.gitlab.com/org/roborally/frontend \
                backend_image=registry.gitlab.com/org/roborally/backend \
                tag=develop env=staging \
                registry=registry.gitlab.com \
                registry_user=CI_USER registry_password=CI_PASSWORD \
                frontend_backend_url=http://backend:8080 \
                spring_profiles_active=production"
```

## Resulting services
- Backend (Spring Boot): exposed on port 8080 (or behind Traefik)
- Frontend (Next.js): exposed on port 3000 (or behind Traefik)
- Optional Postgres DB: only created when `db_url` is not provided

## Smoke tests
After deployment, the CI runs:
- `infra/smoke/smoke_backend.sh <API_URL>` (expects `/api/test` and a 2xx/3xx root response)
- `infra/smoke/smoke_frontend.sh <WEB_URL>` (lands on `/` and checks the page contains "Robo Rally")

