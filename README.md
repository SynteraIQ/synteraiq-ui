# 🚀 SynterAIQ UI Platform

A modern, multi-tenant UI platform built with Next.js, TypeScript, and Tailwind CSS for CapEx management and business intelligence.

## 🎯 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### For New Engineers

```bash
# Navigate to the project
cd synteraiq-ui

# Install dependencies
npm install

# Start development
npm run dev
```

### For Existing Developers

```bash
# Navigate to the project
cd synteraiq-ui

# Start development
npm run dev
```

## 🌐 Applications

- **Admin Interface** (Port 3000) - Platform administration, user management, and CapEx workflow management
- **Website** (Port 3001) - Marketing site and user onboarding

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

### For New Engineers

- [🚀 Engineer Onboarding](./docs/ENGINEER_ONBOARDING.md) - Complete setup guide for new team members
- [📋 Installation Guide](./docs/INSTALLATION.md) - Detailed installation instructions
- [🔧 Setup Guide](./docs/SETUP.md) - Development setup documentation

### For Developers

- [🏗️ Architecture](./docs/ARCHITECTURE.md) - System architecture overview
- [🎨 Design System](./docs/DESIGN_SYSTEM.md) - UI/UX guidelines
- [📦 Project Structure](./docs/STRUCTURE.md) - Code organization

### For Deployment

- [🚀 Render Deployment](./docs/RENDER_DEPLOYMENT.md) - Production deployment guide
- [📊 Deployment Guide](./docs/DEPLOYMENT_GUIDE.md) - General deployment information

## 🔧 Development Commands

### Quick Commands

```bash
# Development
npm run dev                    # Start all apps
npm run dev:admin             # Start admin app only
npm run dev:website           # Start website app only
npm run dev:turbo             # Start with turbo script

# Build
npm run build                 # Build all apps
npm run build:admin           # Build admin app
npm run build:website         # Build website app
npm run build:turbo           # Build with turbo script

# Code Quality
npm run lint                  # Lint all code
npm run type-check            # TypeScript check
npm run clean                 # Clean builds
npm run clean-install         # Clean install dependencies
```

## 🔄 Development Workflow

### 1. Daily Development

```bash
# Start your day
npm run dev

# Make changes in your preferred app
# Changes auto-reload in the browser
```

### 2. Component Development

- Create components in `packages/design-system/components/` or `packages/ui-kit/components/`
- Export from respective package `index.ts` files
- Use TypeScript for all components
- Follow the design system guidelines

### 3. App Development

- Keep app-specific code in respective app directories (`apps/admin/`, `apps/website/`)
- Use shared components from design-system and ui-kit packages
- Follow the established file structure

## 🚨 Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Kill processes on ports
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

#### Dependencies Issues

```bash
# Clean install
npm run clean-install
```

#### Node.js Issues

```bash
# Ensure you have the correct Node.js version
node --version  # Should be >= 18.0.0
npm --version   # Should be >= 9.0.0
```

### Getting Help

1. Check the troubleshooting section in [INSTALLATION.md](./docs/INSTALLATION.md)
2. Review the logs in your terminal
3. Ask the team in Slack/Discord

## 🚀 Production Deployment



### Environment Variables

```bash
# Required
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-backend-api.onrender.com
NEXT_PUBLIC_APP_ENV=production

# Optional
NEXT_PUBLIC_GA_ID=your-google-analytics-id
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

## 🤝 Contributing

### Code Quality

- Follow the established patterns
- Use TypeScript for all new code
- Write meaningful commit messages
- Test your changes

### Best Practices

- Keep components small and focused
- Use shared components from design-system and ui-kit packages
- Follow the naming conventions
- Document complex logic
- Use the shared hooks and utilities from packages

## 📊 Project Status

- ✅ **Admin Interface** - Complete with authentication, CapEx management, and workflow features
- ✅ **Website** - Marketing site with user onboarding
- ✅ **Design System** - Comprehensive component library with design tokens
- ✅ **UI Kit** - Additional shared components
- ✅ **Shared Packages** - Hooks, utilities, and configuration
- ✅ **Documentation** - Comprehensive guides for all use cases

## 🆘 Support

### Immediate Help

- **Setup Issues**: Check [ENGINEER_ONBOARDING.md](./docs/ENGINEER_ONBOARDING.md)
- **Code Issues**: Check the troubleshooting section
- **Team Questions**: Ask in Slack/Discord

### Escalation

1. Try the troubleshooting steps
2. Check the documentation
3. Ask a team member
4. Create an issue if needed

---

## 🎉 Welcome to SynterAIQ UI!

You're now ready to contribute to our modern UI platform for CapEx management and business intelligence. Remember:

- **Ask questions** - We're here to help!
- **Start small** - Make incremental progress
- **Follow patterns** - Learn from existing code
- **Use shared packages** - Leverage the design system and utilities
- **Have fun** - Enjoy building great software!

**Happy coding! 🚀**
