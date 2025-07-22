# Synteraiq UI - Startup Scripts Documentation

This document provides detailed information about the startup scripts for the Synteraiq UI frontend project.

## 🚀 Available Scripts

### 1. `scripts/start_all.sh` - All Applications
Starts all frontend applications using Turbo monorepo.

**Usage:**
```bash
./scripts/start_all.sh
```

**Features:**
- ✅ Starts all three applications (admin, website, runtime)
- ✅ Uses Turbo for efficient monorepo management
- ✅ Kills existing processes on ports 3000, 3001, 3002
- ✅ Automatic dependency installation
- ✅ Process cleanup on exit

**Ports:**
- Admin: http://localhost:3000
- Website: http://localhost:3001
- Runtime: http://localhost:3002

### 2. `scripts/start_admin.sh` - Admin Application Only
Starts only the admin interface application.

**Usage:**
```bash
./scripts/start_admin.sh
```

**Features:**
- ✅ Starts admin interface only
- ✅ Kills existing processes on port 3000
- ✅ Automatic dependency installation
- ✅ Direct navigation to admin app directory

**URL:** http://localhost:3000

### 3. `scripts/start_website.sh` - Website Application Only
Starts only the marketing website application.

**Usage:**
```bash
./scripts/start_website.sh
```

**Features:**
- ✅ Starts website only
- ✅ Kills existing processes on port 3001
- ✅ Automatic dependency installation
- ✅ Direct navigation to website app directory

**URL:** http://localhost:3001

### 4. `scripts/start_runtime.sh` - Runtime Application Only
Starts only the runtime interface application.

**Usage:**
```bash
./scripts/start_runtime.sh
```

**Features:**
- ✅ Starts runtime interface only
- ✅ Kills existing processes on port 3002
- ✅ Automatic dependency installation
- ✅ Direct navigation to runtime app directory

**URL:** http://localhost:3002

### 5. `scripts/test_startup.sh` - Configuration Test
Tests the startup configuration to ensure everything is ready.

**Usage:**
```bash
./scripts/test_startup.sh
```

**Checks:**
- ✅ Node.js installation and version
- ✅ npm installation and version
- ✅ package.json presence
- ✅ Turbo availability
- ✅ App directories existence
- ✅ Port availability (3000, 3001, 3002)

### 6. `scripts/install_deps.sh` - Dependency Installation
Installs all frontend dependencies for the monorepo.

**Usage:**
```bash
./scripts/install_deps.sh
./scripts/install_deps.sh --clean  # Clean install
```

**Features:**
- ✅ Installs root dependencies
- ✅ Installs app dependencies (admin, website, runtime)
- ✅ Installs package dependencies (config, hooks, ui-kit, utils)
- ✅ Optional clean install with `--clean` flag

## 🔧 Technical Details

### Prerequisites
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **Turbo**: Monorepo build system

### Port Configuration
| Application | Port | Purpose |
|-------------|------|---------|
| Admin | 3000 | Admin interface for platform management |
| Website | 3001 | Marketing website and landing page |
| Runtime | 3002 | User-facing runtime application |

### Monorepo Structure
The project uses Turbo for efficient monorepo management:
- **Root**: Contains shared configuration and scripts
- **Apps**: Individual Next.js applications
- **Packages**: Shared libraries and components

## 📋 Prerequisites

Before running the startup scripts, ensure:

1. **Node.js**: Install Node.js 18+ from https://nodejs.org/
2. **npm**: Usually comes with Node.js
3. **Project Setup**: Clone the repository and navigate to synteraiq-ui directory

## 🌐 Application URLs

Once the applications are running:

- **Admin Interface**: http://localhost:3000
  - Platform management and administration
  - User management, settings, analytics
  
- **Marketing Website**: http://localhost:3001
  - Public-facing marketing site
  - Product information, pricing, contact
  
- **Runtime Interface**: http://localhost:3002
  - User-facing application
  - Main application functionality

## 🔍 Troubleshooting

### Common Issues

1. **"Node.js is not installed"**
   - Solution: Install Node.js from https://nodejs.org/

2. **"npm is not installed"**
   - Solution: npm usually comes with Node.js, reinstall Node.js if needed

3. **"Port already in use"**
   - Solution: The script automatically kills existing processes, but you can manually run:
     ```bash
     lsof -ti:3000 | xargs kill -9  # For admin port
     lsof -ti:3001 | xargs kill -9  # For website port
     lsof -ti:3002 | xargs kill -9  # For runtime port
     ```

4. **"Turbo is not installed"**
   - Solution: Run `./scripts/install_deps.sh` to install dependencies

5. **"package.json not found"**
   - Solution: Ensure you're running the script from the synteraiq-ui directory

### Testing Configuration

Run the test script to verify everything is set up correctly:
```bash
./scripts/test_startup.sh
```

## 📝 Script Dependencies

The scripts depend on these files being present:
- `package.json` - Root package configuration
- `turbo.json` - Turbo monorepo configuration
- `apps/admin/package.json` - Admin app configuration
- `apps/website/package.json` - Website app configuration
- `apps/runtime/package.json` - Runtime app configuration

## 🎯 Quick Start Guide

1. **Setup**: Ensure Node.js and npm are installed
2. **Test**: `./scripts/test_startup.sh`
3. **Install Dependencies**: `./scripts/install_deps.sh`
4. **Start All**: `./scripts/start_all.sh`
5. **Access**: Visit the URLs listed above

## 🔄 Development Workflow

### For Full Development
```bash
./scripts/start_all.sh
```
This starts all applications and provides the complete development environment.

### For Individual Development
```bash
./scripts/start_admin.sh    # Work on admin interface
./scripts/start_website.sh  # Work on marketing site
./scripts/start_runtime.sh  # Work on runtime app
```

### For Dependency Management
```bash
./scripts/install_deps.sh        # Install dependencies
./scripts/install_deps.sh --clean # Clean install
```

## 📁 Script Organization

All scripts are organized in the `scripts/` folder for better project structure:

```
synteraiq-ui/
├── scripts/
│   ├── README.md
│   ├── STARTUP_SCRIPTS_README.md
│   ├── start_all.sh
│   ├── start_admin.sh
│   ├── start_website.sh
│   ├── start_runtime.sh
│   ├── test_startup.sh
│   └── install_deps.sh
├── apps/
├── packages/
└── package.json
```

This organization makes it easier to:
- Find and manage all startup scripts
- Keep the project root clean
- Maintain consistent script locations
- Share scripts across team members 