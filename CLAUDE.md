# Claude Rules for SynteraIQ UI

## Import Path Guidelines

### Within @apps/
- **Always use absolute paths** for imports starting from the app root
- Example: `import { Button } from '@apps/admin/components/Button'`
- Example: `import { useAuth } from '@apps/admin/hooks/useAuth'`

### Within @packages/
- **Always use relative paths** for internal package imports
- Example: `import { Button } from '../ui/Button'`
- Example: `import { cn } from '../../utils/cn'`

### Cross-boundary imports
- Apps importing from packages: `import { Button } from '@packages/design-system'`
- Never import from apps into packages (maintain unidirectional dependency)

## Component Architecture

### Decision Tree for Component Placement

1. **Is the component specific to a single app feature?**
   - YES → Place in `@apps/{app-name}/app/{feature}/components/`
   - Example: `@apps/admin/app/approvals/components/ApprovalCard.tsx`

2. **Is the component reusable across multiple features in the same app?**
   - YES → Place in `@apps/{app-name}/components/`
   - Example: `@apps/admin/components/Sidebar.tsx`

3. **Is the component reusable across multiple apps?**
   - YES → Place in `@packages/design-system/components/`
   - Example: `@packages/design-system/components/ui/Button/Button.tsx`

### Component Organization
- Group related components in folders with an index file
- Each component folder should contain:
  - `ComponentName.tsx` - Main component file
  - `index.ts` - Re-export file
  - `ComponentName.test.tsx` - Test file (when applicable)
  - `ComponentName.types.ts` - Type definitions (if complex)

## Code Organization Patterns

### Always Create These Three Elements
1. **Hooks** - Custom React hooks for logic encapsulation
   - App-specific: `@apps/{app}/hooks/`
   - Shared: `@packages/design-system/hooks/`
   
2. **Utils** - Pure utility functions
   - App-specific: `@apps/{app}/utils/`
   - Shared: `@packages/design-system/utils/`
   
3. **Components** - UI components following the placement rules above

### Directory Structure Rules

#### App-Specific Code (`@apps/{app}/`)
- **DO NOT create new files in `@apps/{app}/lib/`** - this is legacy code
- Instead, use:
  - `@apps/{app}/shared/fetch/` → API fetch hooks
  - `@apps/{app}/app/{feature}/hooks/` → Feature-specific hooks
  - `@apps/{app}/app/{feature}/utils/` → Feature-specific utils
  - `@apps/{app}/app/{feature}/components/` → Feature-specific components
  - `@apps/{app}/hooks/` → App-wide hooks
  - `@apps/{app}/utils/` → App-wide utils
  - `@apps/{app}/context/` → App-wide contexts
  - `@apps/{app}/components/` → Shared components within app

#### General/Reusable Code (`@packages/design-system/`)
For logic that can be reused across multiple apps:
- `@packages/design-system/components/` → Reusable UI components
  - `ui/` → Basic UI elements (Button, Input, etc.)
  - `dialog/` → Dialog/modal components
  - `charts/` → Chart components
  - `form/` → Form-related components
- `@packages/design-system/utils/` → General utility functions
  - `cn.ts` → Class name utilities
  - `date.ts` → Date formatting utilities
  - `currency.ts` → Currency formatting
  - `styling.ts` → Style-related utilities
- `@packages/design-system/hooks/` → Reusable hooks (create if needed)
- `@packages/design-system/shadcn/` → Shadcn UI components

The `lib/` directory in apps exists for legacy reasons but should not receive new code

### API Data Fetching
- **Always create custom hooks** for API requests using React Query
- Place fetch hooks in `@apps/{app}/shared/fetch/` directory
- Follow the established pattern from existing hooks

Example pattern to follow:
```typescript
// @apps/admin/shared/fetch/useFetchApprovals.ts
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';

export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      const token = await getToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${env.API_URL}/approvals/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }

      const data = await response.json();
      return data || [];
    },
  });
};
```

Key requirements for fetch hooks:
- Use `useQuery` for GET requests, `useMutation` for POST/PUT/DELETE
- Include proper error handling
- Add authentication headers when needed
- Define TypeScript types for response data
- Use descriptive query keys for caching

### File Structure Example
```
feature/
├── components/
│   └── FeatureComponent.tsx
├── hooks/
│   └── useFeatureLogic.ts
├── utils/
│   └── featureHelpers.ts
├── types.ts
└── page.tsx
```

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
- Validates `npm run build:admin` before allowing push
- Prevents pushing broken code to any remote branch
- Ensures all code in remote repository is buildable

To bypass hook in emergency situations (not recommended):
```bash
git push --no-verify
```

## Additional Rules
- Never expose secrets or API keys in code
- Always validate user input
- Follow existing naming conventions in the codebase
- Document complex logic with clear comments
- Keep dependencies minimal and justified
- remember to always use theme colors like background, foreground, etc. They are defined in the @apps/admin/app/globals.css
- always use ui components from the @packages/design-system/ instead of using average button, input, select, use the Button, Input, Select from there.
- remember that when in a app directory the imports uses alias. When importing from the design-system all you need to specify is import from "@synteraiq/design-system"