# Deployment (Ansible + Docker Compose)

This repo ships an Ansible playbook to deploy the monorepo (frontend + backend) onto a VPS with Docker and Docker Compose v2 installed.

Playbook: `infra/ansible/playbooks/deploy.yml`
Template: `infra/ansible/templates/docker-compose.yml.j2`

## Prerequisites on the VPS
- Docker Engine 24+ with docker compose v2 plugin installed and running
- Git for cloning the repository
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
  - Traefik: enabled with Let's Encrypt TLS; cert email default `admin@se2-e.compute.dtu.dk`

## Variables
The CI populates these via GitLab CI variables and passes them to Ansible. You can also run locally using `--extra-vars`.

Required by playbook:
- env: `staging` or `production`
- git_repo: Git repository URL to clone from (e.g., `$CI_REPOSITORY_URL`)
- git_ref: Git commit SHA or branch to checkout (e.g., `$CI_COMMIT_SHA`)
- enable_traefik: `false` for staging; `true` for production
- frontend_backend_url: URL the frontend uses to reach the backend API
  - Staging: `http://se2-e.compute.dtu.dk:8081`
  - Production: `https://se2-e.compute.dtu.dk:8080`
- spring_profiles_active: usually `production`
- frontend_port, backend_port: explicit host ports when Traefik is disabled (staging)

Note: No container registry is required. The playbook clones the repository on the target server and builds Docker images directly from the source code using the specified Git reference.

## Example manual runs (repository-based)

Staging (dev): direct ports, no Traefik
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                git_repo=https://your-git-server.com/path/to/robo-rally.git \
                git_ref=main \
                enable_traefik=false \
                frontend_port=8000 backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): Traefik + HTTPS on same domain
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                git_repo=https://your-git-server.com/path/to/robo-rally.git \
                git_ref=main \
                enable_traefik=true frontend_domain=se2-e.compute.dtu.dk \
                tls_email=admin@se2-e.compute.dtu.dk \
                frontend_backend_url=https://se2-e.compute.dtu.dk:8080 \
                spring_profiles_active=production"
```

## Deployment Process
1. **Repository Clone**: Ansible clones the specified Git repository and checks out the given commit/branch
2. **Image Building**: Docker images are built directly on the target server from the cloned source code
3. **Service Deployment**: Docker Compose deploys the services using the freshly built images
4. **Health Checks**: Post-deployment smoke tests verify the services are running correctly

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
