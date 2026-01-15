# Use Node.js 22 Alpine for smaller image size
FROM node:22-alpine AS base

# Accept build argument for app name
ARG APP_NAME
ENV APP_NAME=${APP_NAME}

# Validate and echo the build argument
RUN echo "Building app: ${APP_NAME}" && \
    if [ -z "$APP_NAME" ]; then \
        echo "ERROR: APP_NAME build argument is required. Example: --build-arg APP_NAME=admin" && \
        exit 1; \
    fi

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat bash
WORKDIR /app

# Copy package files for all workspaces
RUN echo "Copying package files..."
COPY package.json package-lock.json ./
COPY . .

RUN echo "Setting up the application..."
RUN chmod +x ./scripts/*.sh

# Install dependencies
RUN echo "Installing dependencies..."
RUN npm run setup

# Accept build arguments with default values
ARG NEXT_PUBLIC_API_URL=https://temporal.beezops.ai/api/v1
ARG NEXT_PUBLIC_ADMIN_URL=https://admin.beezops.ai
ARG NEXT_PUBLIC_WEBSITE_URL=https://beezops.ai

# Azure SSO build arguments
ARG AZURE_CLIENT_ID
ARG AZURE_TENANT_ID
ARG NEXT_PUBLIC_AZURE_REDIRECT_PATH=/auth/redirect
ARG NEXT_PUBLIC_AZURE_LOGOUT_PATH=/auth/signin
ARG NEXT_PUBLIC_BASE_URL=https://dev.beezops.ai

# Set environment variables from build arguments
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_ADMIN_URL=${NEXT_PUBLIC_ADMIN_URL}
ENV NEXT_PUBLIC_WEBSITE_URL=${NEXT_PUBLIC_WEBSITE_URL}

# Azure SSO environment variables
ENV NEXT_PUBLIC_AZURE_CLIENT_ID=${AZURE_CLIENT_ID}
ENV NEXT_PUBLIC_AZURE_TENANT_ID=${AZURE_TENANT_ID}
ENV NEXT_PUBLIC_AZURE_REDIRECT_PATH=${NEXT_PUBLIC_AZURE_REDIRECT_PATH}
ENV NEXT_PUBLIC_AZURE_LOGOUT_PATH=${NEXT_PUBLIC_AZURE_LOGOUT_PATH}
ENV NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL}

# Build the specified app
RUN echo "Building ${APP_NAME} app..."
RUN echo "Using API URL: ${NEXT_PUBLIC_API_URL}"
RUN npm run build:${APP_NAME}

# Accept build argument again for runtime
ARG APP_NAME
ENV APP_NAME=${APP_NAME}
ENV NODE_ENV=production

# Generate runtime-config.js from container env vars, then start the app.
ENTRYPOINT ["./scripts/docker-entrypoint.sh"]




CMD npm run start:${APP_NAME}
