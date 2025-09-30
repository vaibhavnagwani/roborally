# Infra

Infrastructure assets for RoboRally CI/CD and deployments.

## Contents
- `ansible/playbooks/deploy.yml` — Deploys frontend + backend via Docker Compose v2 on a target VPS
- `ansible/templates/docker-compose.yml.j2` — Jinja2 template rendered by the playbook
- `smoke/` — Simple bash smoke tests executed post-deploy in CI

## Usage (manual)
You can deploy manually without CI using a one-line inventory.

Staging (dev): direct ports on se2-e.compute.dtu.dk
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=staging \
                frontend_image=REGISTRY/roborally/frontend \
                backend_image=REGISTRY/roborally/backend \
                tag=dev registry=REGISTRY registry_user=<USER> registry_password=<PASSWORD> \
                enable_traefik=false frontend_port=8000 backend_port=8081 \
                frontend_backend_url=http://se2-e.compute.dtu.dk:8081 \
                spring_profiles_active=production"
```

Production (main): Traefik + HTTPS on se2-e.compute.dtu.dk
```bash
ansible-playbook -i "se2-e.compute.dtu.dk," infra/ansible/playbooks/deploy.yml \
  --extra-vars "env=production \
                frontend_image=REGISTRY/roborally/frontend \
                backend_image=REGISTRY/roborally/backend \
                tag=main registry=REGISTRY registry_user=<USER> registry_password=<PASSWORD> \
                enable_traefik=true frontend_domain=se2-e.compute.dtu.dk \
                tls_email=admin@se2-e.compute.dtu.dk \
                frontend_backend_url=https://se2-e.compute.dtu.dk:8080 \
                spring_profiles_active=production"
```

See `docs/deployment.md` for variables and scenarios (ports vs. Traefik, optional external DB, firewall notes).
