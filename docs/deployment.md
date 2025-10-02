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
  - Production: 80 (frontend), 8080 (backend)

The playbook includes preflight checks that will fail fast if any requirements are missing.

## Environments
- Staging (branch `dev`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `http://se2-e.compute.dtu.dk:8000`
  - Backend API: `http://se2-e.compute.dtu.dk:8081`
  - Traefik: disabled; services are published directly on host ports
- Production (branch `main`):
  - Host: `se2-e.compute.dtu.dk`
  - Frontend: `http://se2-e.compute.dtu.dk` (port 80)
  - Backend API: `http://se2-e.compute.dtu.dk:8080`
  - Traefik: disabled; services are published directly on host ports
  - Note: HTTPS/SSL disabled due to VPN-only access (Let's Encrypt requires public internet access)

## Variables
The CI populates these via GitLab CI variables and passes them to Ansible. You can also run locally using `--extra-vars`.

Required by playbook:
- env: `staging` or `production`
- git_repo: Git repository URL to clone from (e.g., `$CI_REPOSITORY_URL`)
- git_ref: Git commit SHA or branch to checkout (e.g., `$CI_COMMIT_SHA`)
- enable_traefik: `false` for both staging and production (VPN deployment)
- frontend_backend_url: URL the frontend uses to reach the backend API
  - Staging: `http://se2-e.compute.dtu.dk:8081`
  - Production: `http://se2-e.compute.dtu.dk:8080`
- spring_profiles_active: usually `production`
- frontend_port, backend_port: explicit host ports for both environments

Note: No container registry is required. The playbook clones the repository on the target server and builds Docker images directly from the source code using the specified Git reference.

## Example manual runs (repository-based)

Staging (dev): direct ports, no Traefik
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," \
  --private-key ~/.ssh/id_rsa \
  -u DTU_USER_ID \
  infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                git_repo=https://oauth2:GITLAB_TOKEN@gitlab.gbar.dtu.dk/se2-robo-rally-group-e/robo-rally.git \
                git_ref=main \
                enable_traefik=false \
                frontend_port=8000 \
                backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): direct ports, no Traefik
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," \
  --private-key ~/.ssh/id_rsa \
  -u DTU_USER_ID \
  infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                git_repo=https://oauth2:GITLAB_TOKEN@gitlab.gbar.dtu.dk/se2-robo-rally-group-e/robo-rally.git \
                git_ref=main \
                enable_traefik=false \
                frontend_port=80 \
                backend_port=8080 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8080 \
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
  - Production: published on `http://se2-e.compute.dtu.dk:8080`
- Frontend (Next.js):
  - Staging: published on `http://se2-e.compute.dtu.dk:8000`
  - Production: published on `http://se2-e.compute.dtu.dk` (port 80)
- Postgres DB: local container for each environment with isolated data volumes

## VPN Deployment Notes
Since the server is only accessible via VPN, SSL/HTTPS certificates cannot be obtained from Let's Encrypt (requires public internet access). Both environments use HTTP-only deployment with direct port publishing instead of Traefik reverse proxy.

## Smoke tests
After deployment, the CI runs:
- `infra/smoke/smoke_backend.sh <API_URL>` (checks `/api/test` and a 2xx/3xx/4xx root response)
- `infra/smoke/smoke_frontend.sh <WEB_URL>` (lands on `/` and checks the page contains "Robo Rally")
