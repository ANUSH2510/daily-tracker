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
# Render's free plan has 512 MB RAM and 0.1 CPU. Java's TOTAL memory = heap + metaspace + code cache
# + thread stacks + native, so each part is capped to keep the whole process under ~450 MB.
# Exceeding 512 MB gets the container killed, and Render returns 502 while it restarts.
ENTRYPOINT ["java", \
  "-Xmx200m", "-Xss512k", \
  "-XX:MaxMetaspaceSize=128m", "-XX:ReservedCodeCacheSize=40m", "-XX:MaxDirectMemorySize=32m", \
  "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", \
  "-jar", "app.jar"]
