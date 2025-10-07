# Claude Rules for SynteraIQ UI

## Import Path Guidelines

### Within @apps/{app}/
- **Always use absolute paths** for imports starting from the app root
- Example: `import { Button } from '@/src/utils/api-client'`
- Example: `import { useAuth } from '@/src/features/auth/hooks/useAuth'`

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

Key requirements for fetch hooks:
- Use `useQuery` for GET requests, `useMutation` for POST/PUT/DELETE
- Include proper error handling
- Add authentication headers when needed
- Define TypeScript types for response data
- Use descriptive query keys for caching


## Clean Code Principles

### TypeScript
- Always use TypeScript with strict mode
- Define interfaces/types for all props and return values
- Avoid `any` type - use `unknown` if type is truly unknown
- Export types alongside components

#### TypeScript Error Resolution
- **Never use hacky workarounds** to silence TypeScript errors
- **Understand the root cause** of type errors before fixing
- **Ask for guidance** when the best approach is unclear
- Common anti-patterns to avoid:
  - Using `as any` to bypass type checking
  - Adding `// @ts-ignore` without understanding why
  - Using `!` (non-null assertion) without being certain
  - Creating overly permissive types just to avoid errors
- Instead:
  - Investigate why TypeScript is showing the error
  - Consider if the types need to be updated
  - Ask: "What's the best way to handle this TypeScript error?"
  - Provide context about the error and possible solutions

### Component Guidelines
- Use functional components with hooks
- Keep components small and focused (single responsibility)
- Extract complex logic into custom hooks
- Use descriptive names that indicate purpose

### State Management
- Prefer local state when possible
- Use Context API for cross-component state within a feature
- Consider global state management only for truly global data

### Styling
- Use Tailwind CSS classes for styling
- Use the `cn()` utility from design-system for conditional classes
- Keep style-related logic in separate utils when complex

### Error Handling
- Always handle loading and error states in data fetching
- Provide meaningful error messages to users
- Use try-catch blocks in async functions

### Performance
- Memoize expensive computations with `useMemo`
- Memoize callbacks passed to children with `useCallback`
- Lazy load components when appropriate
- Use React.memo for pure components receiving stable props

## Testing and Validation

### Before Completing Any Task
- Run type checking: `npm run typecheck` (if available)
- Run linting: `npm run lint` (if available)
- Ensure no TypeScript errors
- Test the feature/fix manually

## Context Awareness

### Before Making Changes
1. **Understand the existing patterns** in the codebase
2. **Check for existing utilities** before creating new ones
3. **Look for similar components** to maintain consistency
4. **Review the feature's architecture** to place code correctly

### Feature Development Flow
1. Analyze if feature is app-specific or reusable
2. Check existing components in design-system for reuse
3. Create necessary hooks for business logic
4. Create utils for pure functions
5. Build components following the placement rules
6. Ensure clean, maintainable code throughout

## Git Commit Guidelines
- Write clear, descriptive commit messages
- Focus on the "why" not just the "what"
- Reference issue numbers when applicable
- Keep commits focused and atomic

### Git Hooks
The repository uses Husky to enforce quality checks:

#### Pre-push Hook (All Branches)
- **Runs on every push** to remote, regardless of branch
- Prevents pushing broken code to any remote branch
- Ensures all code in remote repository is buildable

To bypass hook in emergency situations (not recommended):
```bash
git push --no-verify
```

## UI/UX Design Patterns

### Compact Layout Pattern (Standard across all IQ pages)
Landing pages should follow this consistent pattern for a unified experience:

#### Container & Spacing
- Container: `px-4 py-1 space-y-2 max-w-7xl mx-auto`
- Section spacing: `space-y-2` between major sections
- Grid gaps: `gap-3` for cards/modules

#### Hero Section
- Container: `text-center mb-2`
- Title: `text-xl font-semibold text-foreground mb-1`
- Subtitle: `text-xs text-muted-foreground`

#### Module Cards
- Padding: `p-4` (compact mode)
- Icon container: `p-1.5` with icon size `h-4 w-4`
- Title: `text-sm font-semibold`
- Description: `text-xs text-muted-foreground`
- Layout: Icons and titles on same row for space efficiency

#### Top Navigation Bar
- Height: `py-1` (reduced from py-2)
- Buttons: `h-8` with compact padding
- Text: `text-xs` for labels
- Icons: `w-3.5 h-3.5` or `w-4 h-4`

#### Status Badges (Color Coding)
- Active: Green background
- In Development: Yellow background  
- Future: Gray background

#### Currency & Symbols
- Use ₹ (INR) for Indian market, avoid $ symbol
- Use emojis sparingly for visual categorization (keep professional)

## Additional Rules
- Never expose secrets or API keys in code
- Always validate user input
- Follow existing naming and structure conventions 
- Always comment the code
- Keep dependencies minimal and justified
- remember to always use theme colors like background, foreground, etc. They are defined in the @apps/admin/app/globals.css
- always use ui components from the @synteraiq/design-system/ instead of using average button, input, select, use the Button, Input, Select from there.
- When installing new dependencies, never install at the root level, this is a monorepo, so either install at the app level or the package level.

## Problem-Solving Approach

### ALWAYS Start Simple
1. **Look for the simplest solution first** - Most issues have simple root causes
2. **Check dependencies** - React infinite loops are usually dependency issues in useEffect/useCallback/useMemo
3. **Follow existing patterns** - If something works elsewhere in the codebase, use the same approach
4. **Don't add complexity prematurely** - Only add complex solutions if simple ones don't work
5. **Debug systematically** - Fix one issue at a time, not everything at once

### Common React Issues and Simple Fixes
- **Infinite loops**: Check useEffect dependencies and useCallback dependencies
- **Unstable callbacks**: Ensure useCallback has correct dependencies (not entire objects)
- **Re-render issues**: Look for missing useMemo/useCallback or incorrect dependencies

### When Working with Filters/Search
- Follow the established pattern from AOP Uploads
- Keep filter hooks consistent across all modules
- Use `eslint-disable-line react-hooks/exhaustive-deps` when intentionally excluding dependencies to prevent infinite loops

## Design System Components

### Panel Component System
For creating responsive multi-panel layouts that adapt to different screen sizes.

**Key Features:**
- Responsive layout (desktop: side-by-side, mobile: tabbed navigation)
- State preservation (panels stay mounted when switching tabs on mobile)
- Flexible sizing (Tailwind classes, proportional flex, equal distribution)
- Smooth transitions

**Basic Usage:**
```tsx
import {
  PanelWrapper,
  Panel,
  PanelHeader,
  PanelItem,
  PanelContent,
} from '@synteraiq/design-system';

<PanelWrapper defaultPanelId="chat">
  <Panel variant="separated">
    <PanelHeader>
      {/* Global header - shown on all screen sizes */}
      <nav>Navigation</nav>
    </PanelHeader>

    <PanelItem id="sidebar" size="w-80" icon={FolderTree} label="Topics">
      <PanelContent>
        {/* Sidebar content */}
      </PanelContent>
    </PanelItem>

    <PanelItem id="chat" icon={MessageSquare} label="Chat">
      <PanelContent>
        {/* Main content - state preserved on tab switch */}
      </PanelContent>
    </PanelItem>
  </Panel>
</PanelWrapper>
```

**Advanced: Accessing Panel Context (for manual control):**

If you need to programmatically control the active panel or access panel context, separate the `PanelWrapper` from your component:

```tsx
import { PanelWrapper } from '@synteraiq/design-system';
import { usePanelContext } from '@synteraiq/design-system/components/panel/PanelContext';

// Outer component with PanelWrapper
export function MyView() {
  return (
    <PanelWrapper defaultPanelId="chat">
      <MyViewContent />
    </PanelWrapper>
  );
}

// Inner component can access panel context
function MyViewContent() {
  const { activePanelId, setActivePanelId } = usePanelContext();

  const handleSomeAction = () => {
    // Programmatically switch to a specific panel
    setActivePanelId('chat');
  };

  return (
    <Panel variant="default">
      {/* Your panels */}
    </Panel>
  );
}
```

This pattern is useful when you need to:
- Programmatically switch panels based on user actions
- Read the current active panel ID
- Integrate with other state management logic

Example: See `apps/admin/app/[slug]/knowledge/ask-segs/views/AskSegsView.tsx` for reference.

**Component Reference:**
- `PanelWrapper` - Outermost wrapper, provides context. Props: `defaultPanelId`
- `Panel` - Main container. Props: `variant` ("default" | "bordered" | "separated")
- `PanelHeader` - Optional global header (appears on all screen sizes)
- `PanelItem` - Individual panel. Props: `id` (required), `label`, `icon`, `size`
- `PanelContent` - Content wrapper with consistent padding/scrolling

**Size Options:**
- Equal distribution: `size={undefined}` (default)
- Tailwind classes: `size="w-80"`, `size="w-2/3"`, `size="lg:w-1/3"`
- Proportional flex: `size={2}` (takes 2x space)

**Important Notes:**
- Always provide `id`, `label`, and `icon` for good mobile UX
- Panels remain mounted on mobile (preserves state, scroll, form data)
- Use `defaultPanelId` to specify initial mobile panel
- To access panel context, separate PanelWrapper into outer component
- Full documentation: `packages/design-system/components/panel/README.md`