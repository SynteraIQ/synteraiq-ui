# 🚀 Beezops UI - Engineer Onboarding Guide

Welcome to the Beezops UI team! This guide will help you get up and running quickly.

## 📋 Prerequisites

Before you start, make sure you have:

- **macOS** (recommended) or Linux
- **Git** for version control
- **Homebrew** (for macOS) - [Install here](https://brew.sh/)

## 🎯 Quick Start (5 minutes)

### Step 1: Clone and Navigate

```bash
# Navigate to the project directory
cd /Users/sudha/GMR/CapEX

# Navigate to UI project
cd synteraiq-ui
```

### Step 2: One-Click Setup

```bash
# Run the automated setup (installs everything you need)
./quick-setup.sh
```

### Step 3: Start Development

```bash
# Start all development servers
./start-apps.sh
```

That's it! 🎉 Your development environment is ready.

## 🔧 What the Setup Script Does

The `./quick-setup.sh` script automatically:

✅ **Checks Prerequisites**

- Node.js (installs if missing)
- npm (installs if missing)
- Git (warns if missing)

✅ **Sets Up Environment**

- Creates `.env.local` file
- Configures API endpoints
- Sets up development aliases

✅ **Installs Dependencies**

- Installs all npm packages
- Sets up workspace dependencies
- Runs verification tests

✅ **Creates Development Tools**

- Makes scripts executable
- Sets up shell aliases
- Provides helpful commands

## 🌐 Access Your Applications

After starting the development servers, access:

- **Admin Interface**: http://localhost:3000
- **Website (Marketing)**: http://localhost:3001
- **Runtime App**: http://localhost:3002

## 🛠️ Development Commands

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
# Start development
npm run dev

# Start specific apps
npm run dev:admin
npm run dev:website
npm run dev:runtime

# Build for production
npm run build

# Code quality
npm run lint
npm run type-check
```

## 🏗️ Project Structure

```
synteraiq-ui/
├── apps/
│   ├── admin/            # Admin interface (Port 3000)
│   ├── website/          # Marketing site (Port 3001)
│   └── runtime/          # Runtime app (Port 3002)
├── packages/
│   └── ui-kit/           # Shared components
├── setup-ui.sh           # Full setup script
├── quick-setup.sh        # One-click setup
└── start-apps.sh         # Development startup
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

1. Check this guide first
2. Look at the troubleshooting section in `INSTALLATION.md`
3. Check the logs in your terminal
4. Ask the team in Slack/Discord

## 📚 Learning Resources

### Project Documentation

- [INSTALLATION.md](./INSTALLATION.md) - Detailed setup guide
- [SETUP.md](./SETUP.md) - Development setup
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) - Design guidelines

### Technology Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build System**: Turbo
- **Package Manager**: npm workspaces

### Key Concepts

- **Monorepo**: Multiple apps in one repository
- **Shared Components**: UI components in `packages/ui-kit/`
- **Workspace Dependencies**: Apps depend on shared packages
- **Type Safety**: Full TypeScript coverage

## 🎯 Next Steps

### First Week Goals

1. ✅ Set up development environment
2. 🔄 Familiarize yourself with the codebase
3. 🔄 Understand the project structure
4. 🔄 Learn the development workflow
5. 🔄 Make your first contribution

### Recommended Learning Path

1. **Day 1**: Setup and explore the apps
2. **Day 2**: Understand the component system
3. **Day 3**: Learn the development workflow
4. **Day 4**: Make a small change
5. **Day 5**: Review and ask questions

## 🤝 Team Integration

### Communication

- Join the team Slack/Discord
- Ask questions early and often
- Share your progress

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

## 🆘 Support

### Immediate Help

- **Setup Issues**: Check `INSTALLATION.md`
- **Code Issues**: Check the troubleshooting section
- **Team Questions**: Ask in Slack/Discord

### Escalation

1. Try the troubleshooting steps
2. Check the documentation
3. Ask a team member
4. Create an issue if needed

---

## 🎉 Welcome to the Team!

You're now ready to contribute to Beezops UI. Remember:

- **Ask questions** - We're here to help!
- **Start small** - Make incremental progress
- **Follow patterns** - Learn from existing code
- **Have fun** - Enjoy building great software!

**Happy coding! 🚀**
