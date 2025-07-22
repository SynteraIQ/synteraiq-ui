# SynteraIQ UI - Developer Installation Guide

This guide provides step-by-step instructions for setting up the SynteraIQ UI development environment for new engineers.

## 🚀 Quick Start (For New Engineers)

### Option 1: One-Click Setup (Recommended)
```bash
# Navigate to the project root
cd /Users/sudha/GMR/CapEX/synteraiq-engine

# Navigate to UI directory
cd synteraiq-ui

# Run the automated setup (installs Node.js if needed)
./quick-setup.sh
```

### Option 2: Manual Setup
```bash
# Navigate to the project root
cd /Users/sudha/GMR/CapEX/synteraiq-engine

# Navigate to UI directory
cd synteraiq-ui

# Run the full setup script
./setup-ui.sh

# Or install dependencies manually
npm install
```

### Option 3: Manual Installation
```bash
# Navigate to the project root
cd /Users/sudha/GMR/CapEX/synteraiq-engine

# Navigate to UI directory
cd synteraiq-ui

# Install all dependencies
npm install
```

### 2. Environment Setup
```bash
# Copy environment template
cp .env.example .env.local

# Edit environment variables
nano .env.local
```

### 3. Start Development
```bash
# Start all apps (recommended for development)
./start-apps.sh

# Or start individual apps
npm run dev:website  # Marketing site (Port 3001)
npm run dev:admin    # Admin interface (Port 3000)
npm run dev:runtime  # Runtime app (Port 3002)
```

## 📋 Detailed Installation Steps

### Step 1: Verify Prerequisites
```bash
# Check Node.js version
node --version  # Should be >= 18.0.0

# Check npm version
npm --version   # Should be >= 9.0.0

# Check Git
git --version
```

**Note**: The setup script will automatically install Node.js and npm if they're not found.

### Step 2: Install Dependencies
```bash
# Install all workspace dependencies
npm install

# Verify installation
npm run type-check
```

### Step 3: Environment Configuration
```bash
# Create environment file
cp .env.example .env.local

# Configure backend API URL
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:5001" >> .env.local
```

### Step 4: Database Setup (Optional)
```bash
# If you need to work with backend
cd ../synteraiq-engine
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## 🏗️ Project Structure

```
synteraiq-ui/
├── apps/
│   ├── website/          # Marketing site (Port 3001)
│   ├── admin/            # Admin interface (Port 3000)
│   └── runtime/          # Runtime app (Port 3002)
├── packages/
│   └── ui-kit/           # Shared components
├── package.json          # Root workspace config
├── turbo.json           # Build system config
├── setup-ui.sh          # Full setup script
├── quick-setup.sh       # One-click setup script
└── start-apps.sh        # Development startup script
```

## 🔧 Development Commands

### Start Development Servers
```bash
# Start all apps
npm run dev

# Start specific app
npm run dev:website
npm run dev:admin
npm run dev:runtime
```

### Build Commands
```bash
# Build all apps
npm run build

# Build specific app
npm run build:website
npm run build:admin
npm run build:runtime
```

### Code Quality
```bash
# Lint all code
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking
npm run type-check
```

### Clean and Reset
```bash
# Clean all builds
npm run clean

# Reset dependencies
rm -rf node_modules
npm install
```

## 🌐 Access Points

Once started, access the applications at:
- **Website (Marketing)**: http://localhost:3001
- **Admin Interface**: http://localhost:3000
- **Runtime App**: http://localhost:3002

## 🔄 Development Workflow

### 1. Component Development
- Create components in `packages/ui-kit/components/`
- Export from `packages/ui-kit/index.ts`
- Use TypeScript for all components

### 2. App Development
- Keep app-specific code in respective app directories
- Use shared components from ui-kit
- Maintain consistent file structure

### 3. Testing
```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill processes on specific ports
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
lsof -ti:3002 | xargs kill -9
```

#### 2. Dependency Issues
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 3. TypeScript Errors
```bash
# Run type checking
npm run type-check

# Clear TypeScript cache
rm -rf .turbo tsconfig.tsbuildinfo
```

#### 4. Build Failures
```bash
# Clear Turbo cache
npx turbo clean

# Rebuild all
npm run clean && npm run build
```

### Environment Issues
```bash
# Check environment variables
cat .env.local

# Verify API connectivity
curl http://localhost:5001/health
```

### Node.js Installation Issues
```bash
# If Homebrew is not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js manually
brew install node

# Or use nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
nvm use --lts
```

## 📦 Package Management

### Adding Dependencies
```bash
# Add to specific app
npm install package-name --workspace=admin

# Add to all apps
npm install package-name --workspaces

# Add to ui-kit
npm install package-name --workspace=ui-kit
```

### Workspace Scripts
```bash
# Run script in specific app
npm run dev --workspace=website

# Run script in all apps
npm run build --workspaces
```

## 🚀 Production Deployment

### Build for Production
```bash
# Build all apps
npm run build

# Build specific app
npm run build:admin
```

### Environment Variables for Production
```bash
# Set production environment
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

## 🆕 For New Engineers

### First Time Setup
1. **Clone the repository** (if not already done)
2. **Navigate to UI directory**: `cd synteraiq-ui`
3. **Run quick setup**: `./quick-setup.sh`
4. **Start development**: `./start-apps.sh`

### What the Setup Script Does
- ✅ Checks and installs Node.js (if needed)
- ✅ Checks and installs npm (if needed)
- ✅ Verifies project structure
- ✅ Creates environment files
- ✅ Installs all dependencies
- ✅ Runs verification tests
- ✅ Sets up development aliases
- ✅ Provides next steps

### Development Aliases (After Setup)
```bash
synteraiq-dev      # Start all apps
synteraiq-admin    # Start admin app only
synteraiq-website  # Start website app only
synteraiq-runtime  # Start runtime app only
synteraiq-start    # Run start-apps.sh
```

## 📚 Additional Resources

- [SETUP.md](./SETUP.md) - Detailed setup documentation
- [README.md](./README.md) - Main project documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) - Design system guidelines

## 🆘 Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Review the logs in the terminal
3. Check the documentation in the `docs/` folder
4. Contact the development team

---

**Happy Coding! 🎉** 