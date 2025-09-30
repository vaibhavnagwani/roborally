# Infra

Infrastructure assets for RoboRally CI/CD and deployments.

## Contents
- `ansible/playbooks/deploy.yml` — Deploys frontend + backend via Docker Compose v2 on a target VPS
- `ansible/templates/docker-compose.yml.j2` — Jinja2 template rendered by the playbook
- `smoke/` — Simple bash smoke tests executed post-deploy in CI

## Usage (manual)
You can deploy manually without CI using a one-line inventory:

```bash
ansible-playbook -i "your-host.example.com," infra/ansible/playbooks/deploy.yml \
  --extra-vars "frontend_image=registry.gitlab.com/org/roborally/frontend \
                backend_image=registry.gitlab.com/org/roborally/backend \
                tag=develop env=staging \
                registry=registry.gitlab.com \
                registry_user=<USER> registry_password=<PASSWORD> \
                frontend_backend_url=http://backend:8080 \
                spring_profiles_active=production"
```

See `docs/deployment.md` for all variables and scenarios (with/without Traefik, external DB, etc.).

