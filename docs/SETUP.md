# Beezops UI Setup Guide

This guide explains the new organized structure of the Beezops UI platform and how to work with it.

## 🏗️ New Structure Overview

```
synteraiq-ui/
├── apps/
│   ├── website/          # Marketing site (Port 3001)
│   ├── admin/            # Admin interface (Port 3000)
│   └── runtime/          # End-user app (Port 3002)
├── packages/
│   └── ui-kit/           # Shared component library
├── package.json          # Root workspace config
├── turbo.json           # Build system config
└── start-apps.sh        # Development startup script
```

## 🚀 Quick Setup

### 1. Install Dependencies

```bash
# Install all dependencies for all apps
npm install
```

### 2. Start Development

```bash
# Start all three apps
./start-apps.sh

# Or start individually
npm run dev:website  # Port 3001
npm run dev:admin    # Port 3000
npm run dev:runtime  # Port 3002
```

## 📁 App Structure Details

### Website App (`apps/website/`)

- **Purpose**: Marketing site and user onboarding
- **Port**: 3001
- **Key Features**: Landing page, signup flow, OTP verification
- **Target Users**: Prospective customers, new users

### Admin App (`apps/admin/`)

- **Purpose**: Platform administration
- **Port**: 3000
- **Key Features**: User management, schema management, system config
- **Target Users**: System administrators, account managers

### Runtime App (`apps/runtime/`)

- **Purpose**: End-user application
- **Port**: 3002
- **Key Features**: CapEx management, workflows, AI assistant
- **Target Users**: CapEx managers, project teams

## 🎨 UI Kit Package (`packages/ui-kit/`)

### Shared Components

- All UI components are centralized in `packages/ui-kit/`
- Consistent design across all applications
- TypeScript support with proper types
- Tailwind CSS styling

### Usage in Apps

```tsx
// Import from ui-kit package
import { Button, Card, Input } from "ui-kit";

// Use in any app
export function MyComponent() {
  return (
    <Card>
      <Input placeholder="Enter data..." />
      <Button>Submit</Button>
    </Card>
  );
}
```

## 🔧 Configuration Files

### Each App Has:

- `package.json` - Dependencies and scripts
- `next.config.ts` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration

### Root Level:

- `package.json` - Workspace configuration
- `turbo.json` - Build system configuration
- `tsconfig.json` - Base TypeScript configuration

## 🚀 Development Workflow

### 1. Development Commands

```bash
# Start all apps in development
npm run dev

# Start specific app
npm run dev:website
npm run dev:admin
npm run dev:runtime

# Build all apps
npm run build

# Build specific app
npm run build:website
npm run build:admin
npm run build:runtime
```

### 2. Linting and Testing

```bash
# Lint all code
npm run lint

# Fix linting issues
npm run lint:fix

# Run tests
npm run test

# Type checking
npm run type-check
```

### 3. Clean and Reset

```bash
# Clean all builds
npm run clean

# Reset node_modules
rm -rf node_modules
npm install
```

## 🔄 Migration from Old Structure

### What Changed:

1. **Monorepo Structure**: Apps are now in separate directories
2. **Shared Components**: Moved to `packages/ui-kit/`
3. **Workspace Dependencies**: Apps depend on shared packages
4. **Build System**: Using Turbo for efficient builds

### Migration Steps:

1. **Update Imports**: Change component imports to use `ui-kit`
2. **Move Files**: Move app-specific files to appropriate app directories
3. **Update Configs**: Use app-specific configuration files
4. **Test Builds**: Ensure all apps build correctly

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

## 🎯 Best Practices

### 1. Component Development

- Create components in `packages/ui-kit/components/`
- Export from `packages/ui-kit/index.ts`
- Use TypeScript for all components
- Follow design system guidelines

### 2. App Development

- Keep app-specific code in respective app directories
- Use shared components from ui-kit
- Maintain consistent file structure across apps
- Use environment-specific configuration

### 3. Configuration

- Use app-specific config files
- Share common config through ui-kit
- Use environment variables for app-specific settings
- Maintain consistent naming conventions

## 🔍 Troubleshooting

### Common Issues:

1. **Import Errors**: Ensure ui-kit is properly exported
2. **Build Failures**: Check workspace dependencies
3. **Port Conflicts**: Verify port assignments in package.json
4. **Type Errors**: Run `npm run type-check`

### Solutions:

```bash
# Reset workspace
rm -rf node_modules
npm install

# Clear Turbo cache
npx turbo clean

# Rebuild all
npm run clean && npm run build
```

## 📚 Additional Resources

- [README.md](./README.md) - Main documentation
- [turbo.json](./turbo.json) - Build system configuration
- [start-apps.sh](./start-apps.sh) - Development startup script
- [packages/ui-kit/README.md](./packages/ui-kit/README.md) - UI Kit documentation
