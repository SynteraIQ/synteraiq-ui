# Synteraiq UI - Scripts

This folder contains all the startup and utility scripts for the Synteraiq UI frontend project.

## 📁 Scripts Overview

| Script | Description | Usage |
|--------|-------------|-------|
| `start_all.sh` | Start all frontend applications (admin, website, runtime) | `./scripts/start_all.sh` |
| `start_admin.sh` | Start only the admin application | `./scripts/start_admin.sh` |
| `start_website.sh` | Start only the website application | `./scripts/start_website.sh` |
| `start_runtime.sh` | Start only the runtime application | `./scripts/start_runtime.sh` |
| `test_startup.sh` | Test startup configuration and dependencies | `./scripts/test_startup.sh` |
| `install_deps.sh` | Install all frontend dependencies | `./scripts/install_deps.sh` |

## 🚀 Quick Start

1. **Test Configuration**: `./scripts/test_startup.sh`
2. **Install Dependencies**: `./scripts/install_deps.sh`
3. **Start All Apps**: `./scripts/start_all.sh`
4. **Or Start Individual Apps**:
   - `./scripts/start_admin.sh` (Admin interface)
   - `./scripts/start_website.sh` (Marketing website)
   - `./scripts/start_runtime.sh` (Runtime interface)

## 🌐 Application Ports

| Application | Port | URL | Description |
|-------------|------|-----|-------------|
| Admin | 3000 | http://localhost:3000 | Admin interface for managing the platform |
| Website | 3001 | http://localhost:3001 | Marketing website and landing page |
| Runtime | 3002 | http://localhost:3002 | User-facing runtime application |

## 📖 Detailed Documentation

For detailed information about each script, see [STARTUP_SCRIPTS_README.md](./STARTUP_SCRIPTS_README.md).

## 🔧 Script Features

- ✅ **Automatic Directory Navigation**: Scripts automatically change to project root
- ✅ **Process Management**: Kills existing processes before starting
- ✅ **Dependency Management**: Automatic npm install if needed
- ✅ **Error Handling**: Comprehensive checks and error messages
- ✅ **Development Ready**: Includes debugging and logging features
- ✅ **Monorepo Support**: Works with Turbo monorepo structure

## 🏗️ Project Structure

```
synteraiq-ui/
├── scripts/                    # This folder
│   ├── README.md              # This file
│   ├── start_all.sh           # Start all applications
│   ├── start_admin.sh         # Start admin app
│   ├── start_website.sh       # Start website app
│   ├── start_runtime.sh       # Start runtime app
│   ├── test_startup.sh        # Test configuration
│   └── install_deps.sh        # Install dependencies
├── apps/
│   ├── admin/                 # Admin interface (port 3000)
│   ├── website/               # Marketing website (port 3001)
│   └── runtime/               # Runtime interface (port 3002)
├── packages/
│   ├── config/                # Shared configuration
│   ├── hooks/                 # Shared React hooks
│   ├── ui-kit/                # Shared UI components
│   └── utils/                 # Shared utilities
└── package.json               # Root package.json
``` 