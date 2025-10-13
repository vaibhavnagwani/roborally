# Secrets Management Guide

## Overview

This guide explains how to properly configure secrets for the RoboRally application in different environments (local development, staging, production).

## Critical Security Note

⚠️ **NEVER commit secrets to Git!** All sensitive credentials must be managed through:
- GitLab CI/CD Variables (for deployments)
- Environment variables (for local development)
- `.env` files that are in `.gitignore` (local only)

## Required Secrets

### 1. JWT Secret (`JWT_SECRET`)
- **Purpose**: Signs and verifies JWT authentication tokens
- **Requirements**: 
  - Minimum 32 characters
  - Must be unique per environment (staging ≠ production)
  - Should be cryptographically random
- **Security Impact**: If compromised, attackers can forge authentication tokens for any user

### 2. Database User (`db_user`)
- **Purpose**: PostgreSQL database username
- **Requirements**: Non-default username (not "postgres")
- **Recommendation**: Use environment-specific names (e.g., `roborally_staging`, `roborally_prod`)

### 3. Database Password (`db_password`)
- **Purpose**: PostgreSQL database password
- **Requirements**: 
  - Minimum 12 characters
  - Mix of letters, numbers, and special characters
- **Security Impact**: Direct access to all application data

## Setup Instructions

### For GitLab CI/CD (Required for Deployments)

#### Step 1: Generate Strong Secrets

Generate secure random secrets using one of these methods:

**Option A: Using OpenSSL (recommended)**
```bash
# Generate JWT secret (64 characters)
openssl rand -base64 48

# Generate database password (32 characters)
openssl rand -base64 24
```

**Option B: Using Python**
```python
import secrets
import string

# JWT secret (64 characters)
alphabet = string.ascii_letters + string.digits
jwt_secret = ''.join(secrets.choice(alphabet) for _ in range(64))
print(f"JWT_SECRET: {jwt_secret}")

# DB password (24 characters with special chars)
alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
db_pass = ''.join(secrets.choice(alphabet) for _ in range(24))
print(f"DB_PASSWORD: {db_pass}")
```

#### Step 2: Add Secrets to GitLab

Navigate to your GitLab project:
1. Go to **Settings → CI/CD → Variables**
2. Click **Add Variable**
3. Add the following variables:

**For Staging Environment:**
- Key: `STAGING_JWT_SECRET`
  - Value: `<your-generated-jwt-secret>`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: Yes
  - Environment scope: `staging`

- Key: `STAGING_DB_USER`
  - Value: `roborally_staging`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: No (usernames don't need masking)
  - Environment scope: `staging`

- Key: `STAGING_DB_PASSWORD`
  - Value: `<your-generated-db-password>`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: Yes
  - Environment scope: `staging`

**For Production Environment:**
- Key: `PRODUCTION_JWT_SECRET`
  - Value: `<different-generated-jwt-secret>`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: Yes
  - Environment scope: `production`

- Key: `PRODUCTION_DB_USER`
  - Value: `roborally_prod`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: No
  - Environment scope: `production`

- Key: `PRODUCTION_DB_PASSWORD`
  - Value: `<different-generated-db-password>`
  - Type: Variable
  - ✅ Protected: Yes
  - ✅ Masked: Yes
  - Environment scope: `production`

#### Step 3: Verify in Pipeline

After setting up the variables:
1. Push a commit to the `dev` branch
2. Watch the `deploy:staging` job in GitLab CI/CD
3. You should see: `✓ All required secrets are provided`
4. If secrets are missing, the job will fail with a clear error message

### For Local Development

#### Option 1: Using Environment Variables (Recommended)

Create a `.env.local` file in the project root (already in `.gitignore`):

```bash
# .env.local
export JWT_SECRET="local-dev-secret-not-for-production-use-only"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="postgres"
```

Load it before running the application:
```bash
source .env.local
cd roborally/roborally
./mvnw spring-boot:run
```

#### Option 2: Using IntelliJ IDEA

1. Open **Run → Edit Configurations**
2. Select your Spring Boot run configuration
3. Add to **Environment Variables**:
   ```
   JWT_SECRET=local-dev-secret-not-for-production;SPRING_DATASOURCE_USERNAME=postgres;SPRING_DATASOURCE_PASSWORD=postgres
   ```

#### Option 3: Default Values (Already Configured)

The `application.properties` file has safe defaults for local development:
- JWT secret: A default value (fine for local dev)
- Database: `postgres/postgres@localhost:5432`

These defaults are automatically used when environment variables are not set.

### For Docker Compose (Local)

Update your local `docker-compose.yml` to include secrets:

```yaml
services:
  backend:
    environment:
      JWT_SECRET: "local-docker-secret-change-me"
      SPRING_DATASOURCE_USERNAME: "postgres"
      SPRING_DATASOURCE_PASSWORD: "postgres"
  
  db:
    environment:
      POSTGRES_USER: "postgres"
      POSTGRES_PASSWORD: "postgres"
```

Or use a `.env` file (create `docker-compose.env`):
```env
JWT_SECRET=local-docker-secret-change-me
DB_USER=postgres
DB_PASSWORD=postgres
```

Then reference it:
```yaml
services:
  backend:
    env_file: docker-compose.env
```

## Security Best Practices

### ✅ DO:
- Generate unique secrets for each environment
- Use GitLab's "Protected" and "Masked" options for sensitive variables
- Rotate secrets regularly (every 90 days recommended)
- Use strong, random secrets (minimum 32 characters for JWT)
- Keep production secrets separate from staging
- Document who has access to production secrets

### ❌ DON'T:
- Commit secrets to Git (even in private repos)
- Reuse the same JWT secret across environments
- Share production secrets in Slack/email
- Use simple/guessable passwords
- Store secrets in code comments or documentation
- Log secrets in application logs

## Rotating Secrets

### When to Rotate:
- Every 90 days (scheduled maintenance)
- After a team member with access leaves
- If you suspect a secret has been compromised
- After a security incident

### How to Rotate:

1. **Generate new secrets** (see Step 1 above)
2. **Update GitLab CI/CD variables** with new values
3. **Deploy to staging first** to test
4. **Deploy to production** during maintenance window
5. **Update any external systems** that use the old secrets
6. **Invalidate old JWT tokens** by deploying with the new secret (existing user sessions will be logged out)

## Troubleshooting

### Pipeline fails with "ERROR: STAGING_JWT_SECRET is not set"
- Go to GitLab Settings → CI/CD → Variables
- Verify the variable exists with the correct name
- Check that "Protected" is enabled for protected branches
- Ensure the environment scope matches (`staging` or `production`)

### Application fails to start with JWT errors
- Check that `JWT_SECRET` environment variable is set in the container
- Verify the secret is at least 32 characters long
- Check container logs: `docker logs backend-staging`

### Database connection refused
- Verify `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` match the database container's `POSTGRES_USER` and `POSTGRES_PASSWORD`
- Check that the database is healthy: `docker ps`

### Users getting logged out after deployment
- This is normal when rotating JWT secrets
- All existing tokens are invalidated
- Users need to log in again

## Implementation Summary

The following files have been configured to use secrets:

1. **`application.properties`**: Uses environment variables with fallback defaults
2. **`docker-compose.yml.j2`**: Injects secrets into containers
3. **`deploy.yml`**: Validates secrets are provided and strong enough
4. **`.gitlab/ci/cd.yml`**: Passes secrets from GitLab CI/CD variables to Ansible

## Support

If you encounter issues with secrets management:
1. Check this documentation first
2. Review GitLab CI/CD job logs for specific error messages

