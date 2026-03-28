# ==============================================
# PharmaLine Backend Dockerfile
# Production-ready multi-stage build
# ==============================================

# ----------------------------------------------
# Stage 1: Builder - Compile TypeScript and prepare dependencies
# ----------------------------------------------
FROM node:20-alpine AS builder

# Add build arguments
ARG NODE_ENV=production
ARG APP_VERSION=2.0.0

# Set environment variables
ENV NODE_ENV=${NODE_ENV} \
    APP_VERSION=${APP_VERSION} \
    NODE_OPTIONS="--max-old-space-size=2048"

# Install build dependencies
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git \
    curl \
    bash

# Set working directory
WORKDIR /app

# Copy package files for better layer caching
COPY package*.json ./
COPY package-lock.json ./

# Install ALL dependencies (including dev dependencies for building)
RUN npm ci --include=dev --ignore-scripts && \
    npm cache clean --force

# Copy source code and configuration files
COPY . .

# Build the application
RUN npm run build

# Prune dev dependencies for production
RUN npm prune --omit=dev

# ----------------------------------------------
# Stage 2: Production - Final lightweight image
# ----------------------------------------------
FROM node:20-alpine AS production

# Add runtime arguments
ARG APP_VERSION=2.0.0
ARG BUILD_DATE
ARG VCS_REF
ARG APP_USER=node
ARG APP_GROUP=node

# Set labels for better maintainability
LABEL maintainer="PharmaLine Technologies PLC <tech@pharmaline.et>" \
      version="${APP_VERSION}" \
      description="PharmaLine B2B Pharmaceutical Marketplace Backend" \
      org.label-schema.build-date="${BUILD_DATE}" \
      org.label-schema.name="PharmaLine Backend" \
      org.label-schema.description="Verified B2B Pharmaceutical Platform API" \
      org.label-schema.vcs-ref="${VCS_REF}" \
      org.label-schema.vcs-url="https://github.com/your-org/pharma-b2b-platform" \
      org.label-schema.schema-version="1.0"

# Install production dependencies
RUN apk add --no-cache \
    tzdata \
    curl \
    bash \
    ca-certificates \
    dumb-init \
    && update-ca-certificates \
    && rm -rf /var/cache/apk/*

# Set timezone to Ethiopia
ENV TZ=Africa/Addis_Ababa

# Create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 -G nodejs

# Set working directory
WORKDIR /app

# Copy built application from builder stage
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/public ./public

# Create required directories with proper permissions
RUN mkdir -p /app/logs /app/uploads /app/tmp && \
    chown -R nodejs:nodejs /app/logs /app/uploads /app/tmp && \
    chmod 755 /app/logs /app/uploads /app/tmp

# Set environment variables
ENV NODE_ENV=production \
    NODE_OPTIONS="--max-old-space-size=2048 --unhandled-rejections=strict" \
    PORT=5000 \
    APP_PATH=/app

# Switch to non-root user
USER nodejs

# Expose application port
EXPOSE 5000
EXPOSE 9229

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/server.js"]

# ----------------------------------------------
# Stage 3: Development - For development environment
# ----------------------------------------------
FROM node:20-alpine AS development

# Install development dependencies
RUN apk add --no-cache \
    tzdata \
    curl \
    bash \
    git \
    vim \
    openssh-client \
    && rm -rf /var/cache/apk/*

# Set timezone
ENV TZ=Africa/Addis_Ababa

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY package-lock.json ./

# Install all dependencies (including dev)
RUN npm ci && npm cache clean --force

# Copy source code
COPY . .

# Create required directories
RUN mkdir -p /app/logs /app/uploads /app/tmp

# Install nodemon globally for hot reload
RUN npm install -g nodemon

# Set development environment
ENV NODE_ENV=development \
    PORT=5000 \
    DEBUG=true

# Expose ports
EXPOSE 5000
EXPOSE 9229

# Health check for development
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Start in development mode with hot reload
CMD ["nodemon", "--inspect=0.0.0.0:9229", "src/server.js"]

# ----------------------------------------------
# Stage 4: Test - For running tests in CI/CD
# ----------------------------------------------
FROM node:20-alpine AS test

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY package-lock.json ./

# Install all dependencies
RUN npm ci && npm cache clean --force

# Copy source code
COPY . .

# Create required directories
RUN mkdir -p /app/logs /app/uploads /app/tmp /app/coverage

# Set test environment
ENV NODE_ENV=test \
    CI=true

# Expose ports for testing
EXPOSE 5000

# Default command to run tests
CMD ["npm", "test"]