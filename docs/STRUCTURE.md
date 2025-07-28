# Beezops UI Monorepo Structure

This monorepo contains all the frontend applications and shared packages for Beezops.

## Structure

```
synteraiq-ui/
├── apps/
│   ├── website/       # synteraiq.com public marketing site (port 3001)
│   ├── admin/         # admin console for organizations (port 3000)
│   └── runtime/       # assistant runtime UI (port 3002)
│
├── packages/
│   ├── ui-kit/        # Shared UI components (buttons, cards, tables, etc.)
│   ├── config/        # Shared configuration (Tailwind, ESLint, TypeScript)
│   ├── hooks/         # Shared React hooks (useAuth, useAssistantState, etc.)
│   └── utils/         # Common utilities (API helpers, formatting, etc.)
│
├── package.json       # Root workspace configuration
├── turbo.json         # Turborepo configuration
├── .gitignore         # Git ignore rules
└── README.md          # Project documentation
```

## Apps

### Website (Port 3001)

- **Purpose**: Public marketing site for Beezops
- **URL**: `http://localhost:3001`
- **Features**: Landing page, pricing, documentation, signup/login
- **Structure**: Standard Next.js app with its own `app/` directory

### Admin (Port 3000)

- **Purpose**: Administrative console for organizations
- **URL**: `http://localhost:3000`
- **Features**: User management, organization settings, analytics
- **Structure**: Standard Next.js app with its own `app/` directory

### Runtime (Port 3002)

- **Purpose**: Runtime UI for AI assistants
- **URL**: `http://localhost:3002`
- **Features**: Chat interface, workflow management, assistant interactions
- **Structure**: Standard Next.js app with its own `app/` directory

## Packages

### UI Kit (`@synteraiq/ui-kit`)

- Shared UI components built with Radix UI and Tailwind CSS
- Components: Button, Card, Input, Select, Modal, etc.
- Themes and design system

### Config (`@synteraiq/config`)

- Shared configuration files
- ESLint rules
- Tailwind CSS configuration
- TypeScript configuration

### Hooks (`@synteraiq/hooks`)

- Shared React hooks
- `useAuth` - Authentication state management
- `useAssistantState` - AI assistant state management
- `useTenant` - Multi-tenant context
- `useToast` - Notification system

### Utils (`@synteraiq/utils`)

- Common utility functions
- API helpers
- Data formatting
- Validation functions
- Class name utilities (`cn`)

## Development

### Start all apps

```bash
npm run dev
```

### Start specific app

```bash
npm run dev:website    # Start website only
npm run dev:admin      # Start admin only
npm run dev:runtime    # Start runtime only
```

### Build

```bash
npm run build          # Build all apps
npm run build:website  # Build website only
```

### Linting

```bash
npm run lint           # Lint all packages
npm run lint:fix       # Fix linting issues
```

### Type Checking

```bash
npm run type-check     # Type check all packages
```

## Key Principles

### ✅ **Clean Separation**

- Each app is self-contained with its own `app/` directory
- No shared files at the root level
- Clear boundaries between apps and packages

### ✅ **Shared Code**

- Common components in `packages/ui-kit`
- Common hooks in `packages/hooks`
- Common utilities in `packages/utils`
- Shared configuration in `packages/config`

### ✅ **Monorepo Best Practices**

- Workspace dependencies managed by npm/yarn
- Turborepo for build orchestration
- Consistent tooling across all apps
- Clear import paths (`@synteraiq/ui-kit`, etc.)

## Adding New Packages

1. Create directory in `packages/`
2. Add `package.json` with appropriate name (`@synteraiq/package-name`)
3. Update workspace dependencies in consuming apps
4. Add to turbo.json pipeline if needed

## Adding New Apps

1. Create directory in `apps/`
2. Add `package.json` with appropriate scripts
3. Update root package.json scripts if needed
4. Configure port in app's package.json
