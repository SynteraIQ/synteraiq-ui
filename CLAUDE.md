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
- Run build: `npm run build`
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

#### Pre-commit Hook (Main Branch Protection)
- **Automatic build validation** when committing to `main` or `master`
- Runs `npm run build:admin` to ensure the admin app builds successfully
- Prevents commits if build fails, requiring fixes before proceeding
- Ensures production-ready code on the main branch

#### Pre-push Hook (All Branches)
- **Runs on every push** to remote, regardless of branch
- Validates `npm run build:admin` before allowing push
- Prevents pushing broken code to any remote branch
- Ensures all code in remote repository is buildable

#### Additional Checks (when available)
- **Type checking**: Runs `npm run typecheck` if script exists
- **Linting**: Runs `npm run lint` if script exists
- Both checks must pass for successful commits/pushes

To bypass hooks in emergency situations (not recommended):
```bash
# Skip pre-commit hook
git commit --no-verify -m "Emergency fix"

# Skip pre-push hook  
git push --no-verify
```

## Additional Rules
- Never expose secrets or API keys in code
- Always validate user input
- Follow existing naming conventions in the codebase
- Document complex logic with clear comments
- Keep dependencies minimal and justified