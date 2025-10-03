# RoboRally Backend (Spring Boot)

- Java 21, Spring Boot 3, Maven
- Dockerized via multi-stage build

## Local development

Run tests:
```bash
./mvnw test
```

Run app:
```bash
./mvnw spring-boot:run
```

The app listens on `http://localhost:8080` by default.

Test endpoint:
```bash
curl -s http://localhost:8080/api/test
```

## Environments
- Staging (dev): `http://se2-e.compute.dtu.dk:8081` (test endpoint at `/api/test`)
- Production (main): `https://se2-e.compute.dtu.dk:8080` (test endpoint at `/api/test`)

## Build JAR
```bash
./mvnw -DskipTests package
```

## Docker
Build image:
```bash
docker build -t roborally/backend:dev -f Dockerfile .
```

Run:
```bash
docker run --rm -p 8080:8080 roborally/backend:dev
```

## Configuration
Environment variables commonly used:
- `SPRING_PROFILES_ACTIVE` (e.g. `production`)
- `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`

See repo-level `docs/deployment.md` for production deployment via Ansible.
