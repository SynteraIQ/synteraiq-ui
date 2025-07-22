# 🚀 Beezops UI Platform

A modern, multi-tenant UI platform built with Next.js, TypeScript, and Tailwind CSS.

## 🎯 Quick Start

### For New Engineers

```bash
# Navigate to the project
cd /Users/sudha/GMR/CapEX/synteraiq-ui

# One-click setup (installs everything you need)
./quick-setup.sh

# Start development
./start-apps.sh
```

### For Existing Developers

```bash
# Navigate to the project
cd /Users/sudha/GMR/CapEX/synteraiq-ui

# Install dependencies
npm install

# Start development
npm run dev
```

## 🌐 Applications

- **Admin Interface** (Port 3000) - Platform administration and management
- **Website** (Port 3001) - Marketing site and user onboarding
- **Runtime App** (Port 3002) - End-user application with CapEx management

## 🏗️ Architecture

```
synteraiq-ui/
├── apps/
│   ├── admin/            # Admin interface
│   ├── website/          # Marketing site
│   └── runtime/          # Runtime app
├── packages/
│   └── ui-kit/           # Shared components
├── setup-ui.sh           # Full setup script
├── quick-setup.sh        # One-click setup
└── start-apps.sh         # Development startup
```

## 🛠️ Technology Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build System**: Turbo
- **Package Manager**: npm workspaces
- **UI Components**: ShadCN UI

## 📚 Documentation

### For New Engineers

- [🚀 Engineer Onboarding](./ENGINEER_ONBOARDING.md) - Complete setup guide for new team members
- [📋 Installation Guide](./INSTALLATION.md) - Detailed installation instructions
- [🔧 Setup Guide](./SETUP.md) - Development setup documentation

### For Developers

- [🏗️ Architecture](./ARCHITECTURE.md) - System architecture overview
- [🎨 Design System](./DESIGN_SYSTEM.md) - UI/UX guidelines
- [📦 Project Structure](./STRUCTURE.md) - Code organization

### For Deployment

- [🚀 Render Deployment](./RENDER_DEPLOYMENT.md) - Production deployment guide
- [📊 Deployment Guide](./DEPLOYMENT_GUIDE.md) - General deployment information

## 🔧 Development Commands

### Quick Commands (After Setup)

```bash
synteraiq-dev      # Start all apps
synteraiq-admin    # Start admin app only
synteraiq-website  # Start website app only
synteraiq-runtime  # Start runtime app only
synteraiq-start    # Run start-apps.sh
```

### Manual Commands

```bash
# Development
npm run dev                    # Start all apps
npm run dev:admin             # Start admin app
npm run dev:website           # Start website app
npm run dev:runtime           # Start runtime app

# Build
npm run build                 # Build all apps
npm run build:admin           # Build admin app
npm run build:website         # Build website app
npm run build:runtime         # Build runtime app

# Code Quality
npm run lint                  # Lint all code
npm run type-check            # TypeScript check
npm run clean                 # Clean builds
```

## 🔄 Development Workflow

### 1. Daily Development

```bash
# Start your day
synteraiq-dev

# Make changes in your preferred app
# Changes auto-reload in the browser
```

### 2. Component Development

- Create components in `packages/ui-kit/components/`
- Export from `packages/ui-kit/index.ts`
- Use TypeScript for all components

### 3. App Development

- Keep app-specific code in respective app directories
- Use shared components from ui-kit
- Follow the established file structure

## 🚨 Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Kill processes on ports
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
lsof -ti:3002 | xargs kill -9
```

#### Dependencies Issues

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

#### Node.js Issues

```bash
# If Node.js is not found after setup
brew install node
# Or restart your terminal
```

### Getting Help

1. Check the troubleshooting section in [INSTALLATION.md](./INSTALLATION.md)
2. Review the logs in your terminal
3. Ask the team in Slack/Discord

## 🚀 Production Deployment

### Render Deployment

See [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md) for complete deployment guide.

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
- Use shared components from ui-kit
- Follow the naming conventions
- Document complex logic

## 📊 Project Status

- ✅ **Admin Interface** - Complete with authentication and management features
- ✅ **Website** - Marketing site with user onboarding
- ✅ **Runtime App** - End-user application with CapEx management
- ✅ **UI Kit** - Shared component library
- ✅ **Setup Scripts** - Automated development environment setup
- ✅ **Documentation** - Comprehensive guides for all use cases

## 🆘 Support

### Immediate Help

- **Setup Issues**: Check [ENGINEER_ONBOARDING.md](./ENGINEER_ONBOARDING.md)
- **Code Issues**: Check the troubleshooting section
- **Team Questions**: Ask in Slack/Discord

### Escalation

1. Try the troubleshooting steps
2. Check the documentation
3. Ask a team member
4. Create an issue if needed

---

## 🎉 Welcome to Beezops UI!

You're now ready to contribute to our modern UI platform. Remember:

- **Ask questions** - We're here to help!
- **Start small** - Make incremental progress
- **Follow patterns** - Learn from existing code
- **Have fun** - Enjoy building great software!

**Happy coding! 🚀**
