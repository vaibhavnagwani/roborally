# Testing Guide

## Overview

RoboRally uses a comprehensive testing strategy that combines unit tests and Cucumber BDD (Behavior-Driven Development) tests to ensure code quality and correctness. This guide explains how to run tests locally, understand the CI/CD testing pipeline, and troubleshoot common issues.

### Testing Philosophy

- **Unit Tests**: Fast, focused tests that verify individual components and methods work correctly
- **Cucumber BDD Tests**: Integration tests that verify complete user scenarios and system behavior using Gherkin syntax
- **Separation of Concerns**: Unit and Cucumber tests run separately for faster feedback and clearer failure attribution

## Test Types

### Unit Tests

**Purpose**: Verify individual classes, methods, and components in isolation.

**Characteristics**:
- Fast execution (~7 seconds for the entire suite)
- No external dependencies (no database required)
- Focus on business logic, utilities, and service methods
- Use JUnit 4 framework

**Examples**:
- `AuthServiceTest.java` - Tests authentication logic
- `JwtUtilTest.java` - Tests JWT token generation and validation
- Service layer unit tests

**When to Write Unit Tests**:
- Testing business logic in service classes
- Testing utility methods and helpers
- Testing data transformations and mappers
- Testing validation logic

### Cucumber BDD Tests

**Purpose**: Verify complete user scenarios and system behavior through integration testing.

**Characteristics**:
- Slower execution (~2+ minutes for 70 scenarios)
- Requires PostgreSQL database
- Tests complete workflows end-to-end
- Written in Gherkin syntax (Given/When/Then)
- Located in `src/test/resources/features/`

**Examples**:
- `lobby.feature` - Tests game lobby creation and joining
- `start_game.feature` - Tests game initialization
- `player_movement_history.feature` - Tests robot movement tracking

**When to Write Cucumber Tests**:
- Testing complete user workflows
- Verifying API endpoints work correctly
- Testing database interactions
- Validating business rules across multiple components

## Running Tests Locally

### Prerequisites

**For Unit Tests**:
- Java 21
- Maven 3.9+

**For Cucumber Tests** (additional requirements):
- PostgreSQL 16 (running locally or via Docker)
- Database connection configured in `application.properties`

### Unit Tests Only (Fast)

Run only unit tests without requiring a database:

```bash
cd roborally/roborally
./mvnw test
```

**Expected Output**:
```
[INFO] Tests run: X, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
[INFO] Total time: ~7 seconds
```

**What Happens**:
- Maven Surefire plugin executes all unit tests
- Cucumber tests are excluded automatically
- No database connection needed
- Test reports generated in `target/surefire-reports/`

### All Tests (Unit + Cucumber)

Run the complete test suite including Cucumber integration tests:

```bash
# First, start PostgreSQL database
docker compose up -d postgres

# Then run all tests
cd roborally/roborally
./mvnw verify
```

**Expected Output**:
```
[INFO] --- maven-surefire-plugin:3.2.5:test ---
[INFO] Tests run: X, Failures: 0, Errors: 0, Skipped: 0

[INFO] --- maven-failsafe-plugin:3.2.5:integration-test ---
[INFO] Tests run: 70, Failures: 0, Errors: 0, Skipped: 0

[INFO] BUILD SUCCESS
[INFO] Total time: ~2 minutes
```

**What Happens**:
1. Maven runs unit tests first (test phase)
2. Maven runs Cucumber tests second (integration-test phase)
3. Both test types must pass for build to succeed
4. Test reports generated in `target/surefire-reports/` and `target/failsafe-reports/`

### Cucumber Tests Only

Run only Cucumber BDD tests:

```bash
# Ensure PostgreSQL is running
docker compose up -d postgres

# Run only Cucumber tests
cd roborally/roborally
./mvnw verify -DskipTests
```

**What Happens**:
- Skips unit tests (`-DskipTests` flag)
- Runs only Cucumber integration tests
- Requires database connection

### Running Specific Cucumber Scenarios

Run tests with specific tags for faster feedback:

```bash
# Run only smoke tests
./mvnw verify -Dcucumber.filter.tags="@smoke"

# Run smoke or critical tests
./mvnw verify -Dcucumber.filter.tags="@smoke or @critical"

# Run all tests except slow ones
./mvnw verify -Dcucumber.filter.tags="not @slow"
```

## Database Setup for Cucumber Tests

Cucumber tests are integration tests that require a PostgreSQL database to run. You have two options:

### Option 1: Docker Compose (Recommended)

The easiest way to run Cucumber tests locally is using Docker Compose:

```bash
# Start PostgreSQL in the background
docker compose up -d postgres

# Verify it's running
docker compose ps

# Run Cucumber tests
cd roborally/roborally
./mvnw verify

# Stop PostgreSQL when done
docker compose down
```

**Database Configuration**:
- Host: `localhost`
- Port: `5432`
- Database: `roborally`
- Username: `postgres`
- Password: `postgres`

### Option 2: Local PostgreSQL Installation

If you have PostgreSQL installed locally:

1. Ensure PostgreSQL is running
2. Create a database named `roborally`
3. Update `src/main/resources/application.properties` if needed
4. Run tests: `./mvnw verify`

### Troubleshooting Database Connection

If Cucumber tests fail with connection errors:

```
org.postgresql.util.PSQLException: Connection refused
```

**Solutions**:
1. Check if PostgreSQL is running: `docker compose ps`
2. Start PostgreSQL: `docker compose up -d postgres`
3. Verify connection details in `application.properties`
4. Check PostgreSQL logs: `docker compose logs postgres`

## CI/CD Testing Pipeline

### Pipeline Architecture

The GitLab CI pipeline runs tests in separate jobs for better visibility and parallel execution:

```
GitLab CI Pipeline:
├── prepare stage
│   └── backend:install (cache dependencies)
│
├── test stage (runs in parallel)
│   ├── backend:unit-test
│   │   ├── Runs: ./mvnw test
│   │   ├── Duration: ~7 seconds
│   │   └── No database required
│   │
│   └── backend:cucumber-test
│       ├── Runs: ./mvnw verify -DskipTests
│       ├── Duration: ~2 minutes
│       ├── Database: PostgreSQL service (automatic)
│       └── Runs 70 scenarios
│
└── build stage
    └── backend:build-jar (only if tests pass)
```

### How Database Works in CI

The `backend:cucumber-test` job automatically provisions a PostgreSQL database using GitLab services:

```yaml
backend:cucumber-test:
  services:
    - postgres:16-alpine
  variables:
    POSTGRES_DB: roborally_test
    SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/roborally_test
```

**Key Points**:
- PostgreSQL container starts automatically
- Accessible via hostname `postgres`
- No manual setup required
- Fresh database for each pipeline run

### Test Job Configuration

**Unit Test Job**:
- Image: `maven:3.9-eclipse-temurin-21`
- Command: `mvn test`
- Artifacts: JUnit XML + HTML reports
- Expiration: 30 days

**Cucumber Test Job**:
- Image: `maven:3.9-eclipse-temurin-21`
- Services: `postgres:16-alpine`
- Command: `mvn verify -DskipTests`
- Artifacts: JUnit XML + HTML reports
- Expiration: 30 days

## Viewing Test Reports

### In GitLab UI

GitLab automatically parses test results and displays them in the UI:

1. **Navigate to Pipeline**: Go to CI/CD → Pipelines → Select your pipeline
2. **View Tests Tab**: Click the "Tests" tab to see all test results
3. **Filter Results**: Filter by passed, failed, or skipped tests
4. **View Details**: Click on individual tests to see failure messages and stack traces

**Test Report Features**:
- Total test count and pass/fail statistics
- Execution time for each test
- Failure messages and stack traces
- Historical test trends

### Downloading HTML Reports

For detailed local viewing:

1. **Navigate to Job**: Click on `backend:unit-test` or `backend:cucumber-test` job
2. **Download Artifacts**: Click "Browse" or "Download" on the right sidebar
3. **Extract Archive**: Unzip the downloaded artifacts
4. **Open HTML Report**: 
   - Unit tests: `target/site/surefire-report.html`
   - Cucumber tests: `target/site/failsafe-report.html`

**HTML Report Contents**:
- Summary page with statistics
- Test class listings
- Individual test case details
- Failure stack traces
- Execution time metrics

### Local Test Reports

When running tests locally, reports are generated automatically:

**Unit Test Reports**:
- XML: `target/surefire-reports/TEST-*.xml`
- HTML: `target/site/surefire-report.html` (after running `mvn surefire-report:report`)

**Cucumber Test Reports**:
- XML: `target/failsafe-reports/TEST-*.xml`
- HTML: `target/site/failsafe-report.html` (after running `mvn surefire-report:failsafe-report-only`)

## Writing New Tests

### Writing Unit Tests

Create unit tests in `src/test/java/` matching the package structure:

```java
package com.group_e.roborally.services;

import org.junit.Test;
import static org.junit.Assert.*;

public class MyServiceTest {
    
    @Test
    public void testSomething() {
        // Arrange
        MyService service = new MyService();
        
        // Act
        String result = service.doSomething();
        
        // Assert
        assertEquals("expected", result);
    }
}
```

**Best Practices**:
- Use descriptive test method names
- Follow Arrange-Act-Assert pattern
- Test one thing per test method
- Use meaningful assertion messages

### Writing Cucumber Tests

Create feature files in `src/test/resources/features/`:

```gherkin
Feature: User Authentication
  As a user
  I want to log in to the system
  So that I can access my account

  Scenario: Successful login
    Given a user exists with username "testuser" and password "password123"
    When the user logs in with username "testuser" and password "password123"
    Then the login should succeed
    And a JWT token should be returned
```

Create step definitions in `src/test/java/com/group_e/roborally/cucumber_steps/`:

```java
package com.group_e.roborally.cucumber_steps.services;

import io.cucumber.java.en.*;
import static org.junit.Assert.*;

public class AuthSteps {
    
    @Given("a user exists with username {string} and password {string}")
    public void userExists(String username, String password) {
        // Setup code
    }
    
    @When("the user logs in with username {string} and password {string}")
    public void userLogsIn(String username, String password) {
        // Action code
    }
    
    @Then("the login should succeed")
    public void loginSucceeds() {
        // Assertion code
    }
}
```

**Best Practices**:
- Write scenarios from user perspective
- Use Given-When-Then structure
- Keep scenarios focused and readable
- Reuse step definitions across scenarios
- Use tags for organizing tests (@smoke, @critical, etc.)

## Troubleshooting Common Issues

### Unit Tests Failing

**Problem**: Unit tests fail with compilation errors

**Solution**:
```bash
# Clean and rebuild
./mvnw clean compile test
```

**Problem**: Tests pass locally but fail in CI

**Solution**:
- Check for environment-specific configuration
- Verify Java version matches (Java 21)
- Check for hardcoded paths or assumptions

### Cucumber Tests Failing

**Problem**: `Connection refused` or database connection errors

**Solution**:
```bash
# Ensure PostgreSQL is running
docker compose up -d postgres

# Check PostgreSQL status
docker compose ps

# View PostgreSQL logs
docker compose logs postgres

# Restart if needed
docker compose restart postgres
```

**Problem**: Tests fail with `Table does not exist`

**Solution**:
- Hibernate should auto-create tables based on JPA entities
- Check `application.properties` for `spring.jpa.hibernate.ddl-auto=update`
- Verify database migrations if using Flyway/Liquibase

**Problem**: Tests fail intermittently

**Solution**:
- Check for test isolation issues
- Ensure tests clean up data properly
- Use `@Transactional` for automatic rollback
- Use `@DirtiesContext` if Spring context needs reset

### Maven Build Issues

**Problem**: `Plugin not found` or version conflicts

**Solution**:
```bash
# Update Maven wrapper
./mvnw wrapper:wrapper

# Force update dependencies
./mvnw clean install -U
```

**Problem**: Out of memory errors during tests

**Solution**:
- Increase Maven memory: `export MAVEN_OPTS="-Xmx2048m"`
- Check for memory leaks in tests
- Run tests in smaller batches

### CI/CD Pipeline Issues

**Problem**: Pipeline stuck or timing out

**Solution**:
- Check GitLab runner status
- Verify no infinite loops in tests
- Check for deadlocks in concurrent tests

**Problem**: Artifacts not uploading

**Solution**:
- Verify artifact paths in `.gitlab-ci.yml`
- Check file permissions
- Ensure artifacts are generated before upload

**Problem**: Test reports not appearing in GitLab Tests tab

**Solution**:
- Verify `reports.junit` configuration in `.gitlab-ci.yml`
- Check JUnit XML format is valid
- Ensure XML files match pattern `TEST-*.xml`

## Test Execution Summary

| Command | Tests Run | Database Required | Duration | Use Case |
|---------|-----------|-------------------|----------|----------|
| `./mvnw test` | Unit tests only | No | ~7 seconds | Quick feedback during development |
| `./mvnw verify` | Unit + Cucumber | Yes | ~2 minutes | Complete validation before commit |
| `./mvnw verify -DskipTests` | Cucumber only | Yes | ~2 minutes | Integration testing only |
| `./mvnw verify -Dcucumber.filter.tags="@smoke"` | Tagged scenarios | Yes | ~30 seconds | Quick smoke testing |

## Additional Resources

- [Maven Surefire Plugin Documentation](https://maven.apache.org/surefire/maven-surefire-plugin/)
- [Maven Failsafe Plugin Documentation](https://maven.apache.org/surefire/maven-failsafe-plugin/)
- [Cucumber Documentation](https://cucumber.io/docs/cucumber/)
- [JUnit 4 Documentation](https://junit.org/junit4/)
- [Spring Boot Testing Guide](https://spring.io/guides/gs/testing-web/)

## Getting Help

If you encounter issues not covered in this guide:

1. Check the [project README](../README.md) for general setup instructions
2. Review the [architecture documentation](./architecture.md) for system design
3. Check GitLab pipeline logs for detailed error messages
4. Ask the development team for assistance
