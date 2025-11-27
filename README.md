# RoboRally

A digital implementation of the classic RoboRally board game. Players program robots to navigate a factory floor using command cards in this multiplayer web-based game.

**Tech Stack:** Next.js 15 + React 19 (Frontend) | Spring Boot 3 + Java 21 (Backend) | PostgreSQL 16

---

## Quickstart

### Full Stack (Docker Compose)

Start the entire application stack locally:

```bash
docker compose up --build
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **Test endpoint:** http://localhost:8080/api/test

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3000

### Backend Development

```bash
cd roborally/roborally
./mvnw spring-boot:run
```

Backend runs on http://localhost:8080

---

## Testing

RoboRally uses a comprehensive testing strategy with separated unit tests and Cucumber BDD integration tests.

### Quick Test Commands

```bash
cd roborally/roborally

# Run only unit tests (fast - ~7 seconds)
./mvnw test

# Run all tests: unit + Cucumber BDD (~2+ minutes, 70 scenarios)
./mvnw verify

# Run only tagged Cucumber tests for CI (~30 seconds, 4 scenarios)
./mvnw verify -Dcucumber.filter.tags="@smoke or @critical"
```

**📖 For complete testing documentation, see [docs/testing.md](docs/testing.md)**

---

## Deployment

### Environments

**Staging** (branch: `dev`)
- Frontend: http://se2-e.compute.dtu.dk:8000
- Backend API: http://se2-e.compute.dtu.dk:8081

**Production** (branch: `main`)
- Frontend: https://se2-e.compute.dtu.dk
- Backend API: https://se2-e.compute.dtu.dk:8080

### Security & Secrets

⚠️ **Before deploying**, configure secrets in GitLab CI/CD variables.

**Required GitLab CI/CD Variables:**
- `STAGING_JWT_SECRET`, `STAGING_DB_USER`, `STAGING_DB_PASSWORD`
- `PRODUCTION_JWT_SECRET`, `PRODUCTION_DB_USER`, `PRODUCTION_DB_PASSWORD`

**📖 See [docs/secrets-management.md](docs/secrets-management.md)** for detailed setup instructions.

### CI/CD Pipeline

GitLab pipeline automatically builds, tests, scans, deploys, and runs smoke tests.
- **Staging** deploys from `dev` branch
- **Production** deploys from `main` branch

**📖 See [docs/pipeline.md](docs/pipeline.md)** for pipeline details.

---

## Documentation

### Core Documentation
- **[Testing Guide](docs/testing.md)** - Comprehensive testing strategy and commands
- **[Architecture](docs/architecture.md)** - System architecture and design decisions
- **[Deployment](docs/deployment.md)** - Ansible deployment configuration
- **[Secrets Management](docs/secrets-management.md)** - Security and secrets configuration
- **[Pipeline](docs/pipeline.md)** - CI/CD pipeline stages and configuration
- **[Branching Policy](docs/branching.md)** - Git workflow and branching strategy

### Additional Resources
- **[Domain Model](docs/domainModel.png)** - Visual representation of domain entities
- **[Game Playthrough Overview](docs/Game%20playthrough%20-%20overview.png)** - Game flow diagram

---

## Project Structure

```
.
├── frontend/                    # Next.js React application
├── roborally/roborally/        # Spring Boot backend application
├── api/                        # API documentation and contracts
├── docs/                       # Architecture and deployment docs
├── infra/                      # Infrastructure and deployment configs
└── docker-compose.yml          # Local development environment
```

---

## License

This project is developed as a university coursework project.
