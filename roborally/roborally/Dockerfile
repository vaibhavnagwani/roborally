# Build stage
FROM maven:3.9-eclipse-temurin-21-alpine AS builder

WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# Production stage
FROM gcr.io/distroless/java21-debian12:nonroot

WORKDIR /app
COPY --from=builder --chown=nonroot:nonroot /app/target/*.jar app.jar

EXPOSE 8080
USER nonroot

ENTRYPOINT ["java", "-jar", "/app/app.jar"]

