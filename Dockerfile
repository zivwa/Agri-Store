FROM node:22-bookworm-slim AS frontend
WORKDIR /build
COPY ["AgriStore Frontend/package.json", "AgriStore Frontend/package-lock.json", "./"]
RUN npm ci
COPY ["AgriStore Frontend/index.html", "AgriStore Frontend/vite.config.js", "./"]
COPY ["AgriStore Frontend/src", "./src"]
COPY ["AgriStore Frontend/public", "./public"]
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN=agristore-dev.firebaseapp.com
ARG VITE_FIREBASE_PROJECT_ID=agristore-dev
ARG VITE_FIREBASE_APP_ID
ENV VITE_AUTH_MODE=firebase VITE_API_BASE_URL=/api/v1
RUN test -n "$VITE_FIREBASE_API_KEY" && test -n "$VITE_FIREBASE_APP_ID" && npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /build
COPY agristore-backend/pom.xml ./
COPY agristore-backend/src ./src
COPY --from=frontend /build/dist/ ./src/main/resources/static/
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /build/target/agristore-backend-0.1.0.jar ./app.jar
USER 1000:1000
ENV PORT=10000 BIND_ADDRESS=0.0.0.0 SERVE_STOREFRONT=true
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
