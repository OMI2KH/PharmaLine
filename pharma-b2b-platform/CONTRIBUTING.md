# Contributing to PharmaLine

Thank you for your interest in contributing to PharmaLine! This document provides guidelines and instructions for contributing to our B2B Pharmaceutical Marketplace platform.

## Code of Conduct

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## Getting Started

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- Git

### Development Setup
1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/pharma-b2b-platform.git`
3. Navigate to the project: `cd pharma-b2b-platform`
4. Install dependencies: `npm run install`
5. Set up environment: `cp .env.example .env`
6. Start services: `npm run docker`
7. Run migrations: `npm run db:migrate`
8. Seed database: `npm run db:seed`

## Development Workflow

### Branch Strategy
- `main` - Production-ready code
- `develop` - Development branch
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Critical production fixes
- `release/*` - Release preparation

### Creating a Branch
```bash
# For new features
git checkout -b feature/amazing-feature

# For bug fixes
git checkout -b bugfix/fix-issue-123

# For documentation
git checkout -b docs/update-readme