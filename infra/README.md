# Infra

Infrastructure assets for RoboRally CI/CD and deployments.

## Contents
- `ansible/playbooks/deploy.yml` — Deploys frontend + backend via Docker Compose v2 on a target VPS (builds images from Git repository)
- `ansible/templates/docker-compose.yml.j2` — Jinja2 template rendered by the playbook
- `smoke/` — Simple bash smoke tests executed post-deploy in CI

## Target host prerequisites (no-sudo mode)

The playbook runs without sudo privileges. Pre-provision the target host with:

### Required software
- **Docker Engine** 24+ with docker compose v2 plugin installed and running
  - Verify: `docker version`, `docker compose version`, `docker ps`
- **Git** for cloning the repository
  - Verify: `git --version`
- **Python 3** for Ansible modules
  - Verify: `python3 --version`

### User permissions
- Deploy user must be in the `docker` group (no sudo required)
  - Verify: `id -nG | tr ' ' '\n' | grep -x docker`
- SSH key-based authentication configured for the deploy user

### Network/Firewall
- **Staging** (dev branch): ports `8000` (frontend) and `8081` (backend)
- **Production** (main branch): ports `80`, `443` (Traefik HTTPS), and `8080` (backend API)

### Directory permissions
- Deploy user can create directories under `/opt/roborally/`

The playbook includes preflight checks that will fail fast if any requirements are missing.

## Usage (manual)
You can deploy manually without CI by providing the Git repository URL and commit reference.

Staging (dev): direct ports on se2-e.compute.dtu.dk
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                git_repo=<GIT_REPOSITORY_URL> \
                git_ref=<COMMIT_SHA_OR_BRANCH> \
                enable_traefik=false frontend_port=8000 backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): Traefik + HTTPS on se2-e.compute.dtu.dk
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                git_repo=<GIT_REPOSITORY_URL> \
                git_ref=<COMMIT_SHA_OR_BRANCH> \
                enable_traefik=true frontend_domain=se2-e.compute.dtu.dk \
                tls_email=admin@se2-e.compute.dtu.dk \
                frontend_backend_url=https://se2-e.compute.dtu.dk:8080 \
                spring_profiles_active=production"
```

See `docs/deployment.md` for variables and scenarios (ports vs. Traefik, optional external DB, firewall notes).
