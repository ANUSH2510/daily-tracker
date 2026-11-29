# One image: builds the React app, puts it inside the Spring Boot jar, runs the jar.

# 1) Frontend
FROM node:22-alpine AS web
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# vite.config.ts writes the build to ../backend/src/main/resources/static
RUN npm run build

# 2) Backend
FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /app/backend
COPY backend/pom.xml .
RUN mvn -q dependency:go-offline
COPY backend/src ./src
COPY --from=web /app/backend/src/main/resources/static ./src/main/resources/static
RUN mvn -q -DskipTests package

# 3) Runtime (small JRE only)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=api /app/backend/target/daily-tracker-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
