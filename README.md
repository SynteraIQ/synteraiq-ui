# 🚀 SynterAIQ UI Platform

A modern, multi-tenant UI platform built with Next.js, TypeScript, and Tailwind CSS for CapEx management and business intelligence.

## 🎯 Quick Start

### Prerequisites

- Docker and Docker Compose (for containerized development)
- Node.js 22
- NPM 10
- Copy .env.example to .env

# Option 1: Manually (Recommended)
- run `npm run setup` to install the deps
- run the start script from the root e.g. `npm run dev:admin`


### Option 2: Docker Development 

```bash
# Navigate to the project
cd synteraiq-ui

# Start with Docker Compose
docker-compose up

# The admin interface will be available at http://localhost:3000
```

## 🌐 Applications

- **Admin Interface** (Port 3000) - Platform administration, user management, and CapEx workflow management
- **Website** (Port 3001) - Marketing site and user onboarding

## 🐳 Docker Development

### Quick Start with Docker

```bash
# Start all services
docker-compose up

# Start in detached mode (background)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Docker Services

- **ui-admin-dev** - Admin interface development server
  - Port 3000: Next.js development server
  - Hot reloading enabled
  - Volume mounts for live code changes

### Docker Commands

```bash
# View running containers
docker-compose ps

# Rebuild and start (usually it's not necessary to rebuild)
docker-compose up --build

# Rebuild specific service
docker-compose build ui-admin-dev

# Access container shell
docker-compose exec ui-admin-dev sh

# Clean up
docker-compose down --volumes --remove-orphans
```

## 🏗️ Architecture

```
synteraiq-ui/
├── apps/
│   ├── admin/            # Admin interface with CapEx management
│   └── website/          # Marketing site
├── packages/
│   ├── ui-kit/           # Shared UI components
│   ├── design-system/    # Design tokens and components
│   ├── hooks/            # Shared React hooks
│   ├── utils/            # Utility functions
│   └── config/           # Shared configuration
├── scripts/
│   ├── dev_with_turbo.sh # Development startup script
│   └── build_with_turbo.sh # Build script
└── docs/                 # Project documentation
```

## 🛠️ Technology Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build System**: Turbo
- **Package Manager**: npm workspaces
- **UI Components**: ShadCN UI + Custom Design System

## 📚 Documentation

### Common Issues

#### Docker Issues

## KeyError: 'ContainerConfig'
```bash
# It's a docker related issue, clean everything
docker-compose down --volumes --remove-orphans
docker-compose build --no-cache [app-name]
docker-compose up [app-name]

```
