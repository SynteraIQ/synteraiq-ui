# 🚀 SynterAIQ UI Platform

A modern, multi-tenant UI platform built with Next.js, TypeScript, and Tailwind CSS for CapEx management and business intelligence.

## 🎯 Quick Start

### Prerequisites

- Docker and Docker Compose (for containerized development)
- Node.js 22
- NPM 10
- Copy .env.example to .env (at the root level)

# Option 1: Manually (Recommended)
- run `npm run setup` to install the deps
- run the start script from the root e.g. `npm run dev` (will start the admin by default)

# Guidelines

## Import Path Guidelines

### Within @apps/{app}/
- **Always use absolute paths** for imports starting from the app root
- Example: `import { Button } from '@/app/{app}/src/utils/api-client'`
- Example: `import { useAuth } from '@/app/{app}/src/features/auth/hooks/useAuth'`

### Within @packages/
- **Always use relative paths** for internal package imports
- Example: `import { Button } from '../../'` (root of the package)
- Example: `import { cn } from '../../..` (root of the package)

### Cross-boundary imports
- Apps importing from packages: `import { Button } from '@synteraiq/design-system'`
- Never import from apps into packages (maintain unidirectional dependency)


### Directory Structure Rules

#### App-Specific Code (`@apps/{app}/`)

- **DO NOT create new files in `@apps/{app}/lib/`** — this is legacy code.

- Follow a **feature-first structure** under `@apps/{app}/src/features/{feature}/`:

  - `model/` → feature data contracts
    - `types.ts` → TypeScript types for the domain
    - `zod-schemas.ts` → Zod validation schemas
    - `mappers.ts` → functions mapping API responses ↔ domain models

  - `api/` → server interaction
    - API-specific React Query hooks (if directly tied to that API call)

  - `hooks/` → reusable feature-specific hooks

  - `utils/` → feature-specific utility functions

  - `ui/` → feature UI components (PascalCase folders)
    - each component in its own folder with:
      - `Component.tsx` → React component
      - `use-*.ts` → component-specific hook (colocated)
      - `*.test.tsx` → component-tests
      - subfolders as needed for related pieces

#### Outside of features (within `@apps/{app}/src/`)
- `hooks/` → app-wide hooks (used across multiple features)
- `utils/` → app-wide utilities (e.g., `api-client-utils.ts`)
- `providers/` → app-wide providers (e.g., `ReactQueryContext.tsx`)
- **No top-level `lib/` or `components/` directories.**
  - UI lives inside features or, when page-specific, is colocated under `app/{page}/ComponentForPage/`.

#### Naming Conventions

- **Components (files & folders):** `PascalCase` → `ProposalList/ProposalList.tsx`
- **Pages:** `kebab-case` → `chat` -> `page.tsx`
- **Non Component folders:** `kebab-case` → `form`, `list`, `ui`
- **Hooks & utilities:** `kebab-case` → `use-proposal-list.ts`, `proposal-utils.ts`
- **Features (folders):** plural → `features/proposals`
- **Entity files inside features:** singular → `ProposalList.tsx`, `proposal-types.ts`
- **Tests:** colocated, named `*.test.tsx`
- **Colocation rule:**
  - If a hook/util is **only used by one component**, colocate it in that component’s folder.
  - If it’s reused across multiple components in the same feature, promote it to `hooks/` or `utils/`.
  - If it’s reused across multiple features, promote it to `src/hooks/` or `src/utils/`.


#### Example Structure

```txt
admin (app inside of monorepo)
    app
        {page}/
            page.tsx
            ComponentForPage/
                ComponentForPage.tsx
                component-for-page-utils.ts
                subfolder/
    src/
        utils/
            api-client-utils.ts
        hooks/
            use-admin-specific-logic.ts
        features/
            proposals/
                model/
                    proposal-types.ts
                    proposal-mappers.ts
                    proposal-zod-schemas.ts
                api/
                    use-fetch-all-proposals.ts
                    use-mutate-create-proposal.ts
                hooks/
                    use-specific-proposal-logic.ts
                utils/
                    proposal-utils.ts
                ui/
                 ProposalList/
                    ProposalList.tsx
                    proposal-list.types.ts
                    use-proposal-list.ts         
                    ProposalList.test.tsx
                 ProposalCreateForm/
                    ProposalCreateForm.tsx
                    use-proposal-create-form.ts 
                    proposal-create-form.types.ts
                 ProposalCreateFormCompact/
                    ProposalCreateFormCompact.tsx
                    use-proposal-create-form-compact.ts
                    proposal-create-form-compact.types.ts
                 ProposalSidebar/
                    ProposalSidebar.tsx
```

#### General/Reusable Code (`@synteraiq/design-system/`)

For logic and components that can be reused across multiple apps:

- `@synteraiq/design-system/` → Feature-agnostic, reusable UI components

- `shadcn/` → **Raw Shadcn UI components**  
  ⚠️ This folder is an implementation detail. **Do not import from here directly.**  
  - Only wrapper components inside `ui/` may import from `shadcn/`.  
  - Wrappers should be one-to-one mappings (e.g., wrap `shadcn/button` in `ui/Button.tsx`).  

- `ui/` → Our public design-system primitives  
  - Basic UI elements (Button, Input, etc.) and shadcn-wrapped components  
  - **Rules:**
    - **Apps must always import via the package root:**  
      ✅ `import { Button } from "@synteraiq/design-system";`  
      ❌ `import { Button } from "@synteraiq/design-system/ui";`  
      ❌ `import { Button } from "@synteraiq/design-system/shadcn";`  
    - Within the design system itself, all internal imports should be **relative to the root index**:  
      ✅ `import { Button } from "..";` inside another design-system component.  
    - Only wrapper components can import directly from `shadcn/`.  
  - `index.ts` → re-export shadcn-wrapped components or the shadcn components themselves. This acts as the single entrypoint.  

- `dialog/` → Reusable modal/dialog components  
- `charts/` → Charting primitives (e.g., bar chart, pie chart wrappers)  
- `form/` → Reusable form-related components (FormField, FormError, RHF wrappers, etc.)  

- `@synteraiq/design-system/utils/` → General, reusable utility functions  
  - `cn.ts` → className utilities  
  - `date.ts` → date/time formatting  
  - `currency.ts` → currency/number formatting  
  - `styling.ts` → style-related helpers (theme helpers, variants, etc.)  

- `@synteraiq/design-system/hooks/` → Cross-app reusable hooks (create as needed)  
  - Example: `use-debounce.ts`, `use-disclosure.ts`, `use-copy-to-clipboard.ts`

---

#### Adding More Shadcn Components

When you need a new Shadcn component:

1. **Generate/import it into `shadcn/`** (using copy-paste and manually installing the deps).  
   - This folder contains raw, unmodified shadcn code.  

2-A. **Wrap it in `ui/`** (or do step 2-B):  
   - Create a wrapper component with the same name, exporting only the API you want to expose.  
   - Apply any styling variants, props typing, or opinionated defaults here.  

2-B. **Re-export via `ui/index.ts`**:  
   - Ensure consumers import only from `@synteraiq/design-system`.  
   - Never expose `shadcn/` directly.  


```

## 🧪 Testing

### Playwright End-to-End Testing
Playwright is an automated browser testing framework that simulates real user interactions with your web application. It can test across multiple browsers (Chrome, Firefox, Safari) and devices.

**Prerequisites:** Run setup first to install dependencies and browsers
```bash
npm run setup
```

**Running Tests:**
```bash
# run tests without the interface
npm run test

# Run tests with visual interface
npm run test:ui


```

The tests will automatically open browsers, navigate to pages, click buttons, fill forms, and verify that everything works as expected.

## 📚 Documentation

### Component Documentation
- [IQPanel Implementation Guide](./docs/iq-panel-implementation.md) - Comprehensive guide for implementing and using the IQPanel component system

