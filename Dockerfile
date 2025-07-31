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

# Since we currently deploy on github and then use the pre-built image,
# we can't use digital ocean's envs. For now the easiest way is to hardcode the prod envs here
# this will change when we setup the CI/CD pipeline, or we can deploy the front-end diffrently
# doing the build on digital ocean itself
ENV NEXT_PUBLIC_API_URL=https://temporal.beezops.ai

# Build the specified app
RUN echo "Building ${APP_NAME} app..."
RUN npm run build:${APP_NAME}

# Accept build argument again for runtime
ARG APP_NAME
ENV APP_NAME=${APP_NAME}
ENV NODE_ENV=production




CMD npm run start:${APP_NAME}
