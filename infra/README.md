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

### Directory permissions
- Deploy user can create directories under `/opt/roborally/`

The playbook includes preflight checks that will fail fast if any requirements are missing.

## Usage (manual)

**For detailed deployment scenarios, variables, and complete examples, see [`docs/deployment.md`](../docs/deployment.md).**

Basic usage pattern:
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," \
  --private-key ~/.ssh/id_rsa \
  -u <DEPLOY_USER> \
  infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=<staging|production> \
                git_repo=<GIT_REPOSITORY_URL> \
                git_ref=<COMMIT_SHA_OR_BRANCH> \
                [additional variables...]"
```

## CI/CD Integration
- The CI/CD pipeline (see [`docs/pipeline.md`](../docs/pipeline.md)) automates deployment using this playbook.
- The deploy user (`-u <DEPLOY_USER>`) can be set via a GitLab CI/CD environment variable (e.g., `DEPLOY_USER`).
- If you set `DEPLOY_USER` in the GitLab environment, it will be used by the pipeline. You can override it by passing `-u` manually when running Ansible yourself.
- For full pipeline logic and environment variable usage, see [`docs/pipeline.md`](../docs/pipeline.md).

## Documentation

- **Infrastructure setup and basic usage**: This document
- **Detailed deployment scenarios and variables**: [`docs/deployment.md`](../docs/deployment.md)
- **CI/CD pipeline logic and automation**: [`docs/pipeline.md`](../docs/pipeline.md)

> **Note:** This README focuses on infrastructure setup and basic playbook usage. Avoid duplicating deployment scenarios or variable details here - refer to the deployment documentation instead.
