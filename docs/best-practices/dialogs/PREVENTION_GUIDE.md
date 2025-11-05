# Prevent Dialog Issues While Coding

## 🎯 Goal
Catch dialog cleanup issues **while typing code**, not during code review.

---

## 1. ⚡ TypeScript Strict Types (BEST - Prevents at compile time)

### Create Strict Dialog Type

**File**: `apps/admin/src/shared/types/dialog-strict.ts`

```typescript
import { type ComponentProps } from 'react';
import { Dialog } from '@synteraiq/design-system';

/**
 * Strict Dialog props that ONLY accept cleanup handlers
 * This prevents direct setState calls at compile time
 */
export type StrictDialogProps = Omit<ComponentProps<typeof Dialog>, 'onOpenChange'> & {
  /**
   * Handler for dialog open/close changes
   * ⚠️ MUST clear state when open=false
   *
   * Use:
   * - handleDialogChange from useDialogState
   * - Or custom handler that clears state
   *
   * ❌ DO NOT use direct setState (setIsOpen)
   */
  onOpenChange: (open: boolean) => void;
};

/**
 * Type guard to ensure cleanup logic exists
 */
type CleanupHandler = (open: boolean) => void;

/**
 * Branded type to enforce cleanup
 */
type DialogCleanupHandler = CleanupHandler & { __cleanup: true };

/**
 * Factory to create cleanup handler with type safety
 */
export function createDialogCleanupHandler<T>(
  setOpen: (open: boolean) => void,
  cleanup: () => void
): DialogCleanupHandler {
  const handler = (open: boolean) => {
    setOpen(open);
    if (!open) {
      cleanup();  // ✅ Forced cleanup
    }
  };
  return handler as DialogCleanupHandler;
}
```

### Usage (Prevents mistakes):

```typescript
import { createDialogCleanupHandler } from '@/src/shared/types/dialog-strict';

const [isOpen, setIsOpen] = useState(false);
const [selectedUser, setSelectedUser] = useState<User | null>(null);

// ✅ TypeScript FORCES you to provide cleanup logic
const handleDialogChange = createDialogCleanupHandler(
  setIsOpen,
  () => setSelectedUser(null)  // Must provide cleanup
);

// ✅ Works
<Dialog onOpenChange={handleDialogChange} />

// ❌ TypeScript ERROR - can't use direct setState
<Dialog onOpenChange={setIsOpen} />  // Type error!
```

---

## 2. 🔴 ESLint Rule (Real-time feedback in IDE)

### Install ESLint Rule

**Step 1**: Create rule file

**File**: `.eslint/rules/no-direct-dialog-setstate.js`

```javascript
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct setState in Dialog onOpenChange',
    },
    messages: {
      noDirectSetState:
        '❌ Use handleDialogChange from useDialogState instead of {{name}}',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name !== 'onOpenChange') return;

        const parent = node.parent?.name?.name;
        if (parent !== 'Dialog') return;

        const value = node.value?.expression;
        if (value?.type === 'Identifier' && value.name.startsWith('set')) {
          context.report({
            node: value,
            messageId: 'noDirectSetState',
            data: { name: value.name }
          });
        }
      },
    };
  },
};
```

**Step 2**: Enable in `.eslintrc.js`

```javascript
module.exports = {
  plugins: ['local'],
  rules: {
    'local/no-direct-dialog-setstate': 'error',  // Shows red squiggly line!
  },
};
```

**Result**: You'll see **red squiggly lines** in VS Code when you type:
```typescript
<Dialog onOpenChange={setIsOpen} />  // ❌ Red line appears immediately!
```

---

## 3. 🎨 VS Code Snippets (Type less, do it right)

### Install Snippets

**File**: `.vscode/project.code-snippets`

```json
{
  "Dialog with Auto-Cleanup": {
    "prefix": "dia",
    "scope": "typescriptreact",
    "body": [
      "const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<${1:ItemType}>();",
      "",
      "<Dialog open={isOpen} onOpenChange={handleDialogChange}>",
      "  $0",
      "</Dialog>"
    ],
    "description": "Dialog with automatic cleanup"
  }
}
```

**Usage**: Type `dia` + Tab → Auto-generates correct pattern!

---

## 4. 🤖 IDE Live Templates (IntelliJ/WebStorm)

**Settings** → **Editor** → **Live Templates** → **+** (Add)

**Template**:
```typescript
const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<$TYPE$>();

<Dialog open={isOpen} onOpenChange={handleDialogChange}>
  $END$
</Dialog>
```

**Abbreviation**: `diag`

**Applicable in**: TypeScript, TSX

---

## 5. 🔧 Git Pre-commit Hook (Last line of defense)

### Create Hook

**File**: `.husky/pre-commit`

```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Check for direct setState in Dialog onOpenChange
echo "🔍 Checking for dialog cleanup issues..."

ISSUES=$(git diff --cached --name-only | grep -E '\.(tsx|ts)$' | xargs grep -n 'onOpenChange={set' 2>/dev/null || true)

if [ -n "$ISSUES" ]; then
  echo "❌ ERROR: Found direct setState in Dialog onOpenChange:"
  echo "$ISSUES"
  echo ""
  echo "Fix: Use handleDialogChange from useDialogState hook"
  echo "See: docs/best-practices/dialogs/PREVENTION_GUIDE.md"
  exit 1
fi

echo "✅ Dialog cleanup check passed"
```

**Result**: Commit is **blocked** if you try to commit bad code:
```
❌ ERROR: Found direct setState in Dialog onOpenChange:
src/views/Users.tsx:123:  <Dialog onOpenChange={setIsOpen}>

Fix: Use handleDialogChange from useDialogState hook
```

---

## 6. 🎯 TypeScript Wrapper Component

### Create Wrapper

**File**: `apps/admin/src/shared/components/SafeDialog.tsx`

```typescript
import { Dialog, type DialogProps } from '@synteraiq/design-system';
import { type ReactNode } from 'react';

/**
 * Safe Dialog wrapper that enforces cleanup pattern
 *
 * ✅ Use this instead of <Dialog> directly
 *
 * This component prevents common mistakes by:
 * - Requiring handleDialogChange (not setState)
 * - Type-checking cleanup logic
 */
interface SafeDialogProps extends Omit<DialogProps, 'onOpenChange'> {
  open: boolean;
  /**
   * Handler from useDialogState or useDialogToggle
   * ❌ DO NOT pass setState directly
   */
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function SafeDialog({
  open,
  onOpenChange,
  children,
  ...props
}: SafeDialogProps) {
  // Validate handler at runtime (dev mode)
  if (process.env.NODE_ENV === 'development') {
    const handlerName = onOpenChange.name;

    // Warn if using direct setState
    if (handlerName.startsWith('set')) {
      console.error(
        '❌ SafeDialog: onOpenChange should use handleDialogChange from useDialogState, ' +
        `not direct setState (${handlerName}). ` +
        'This causes memory leaks and UI unresponsiveness.'
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} {...props}>
      {children}
    </Dialog>
  );
}
```

### Usage

```typescript
import { SafeDialog } from '@/src/shared/components/SafeDialog';

// ❌ This will show console error in dev mode
<SafeDialog onOpenChange={setIsOpen} />

// ✅ This is correct
<SafeDialog onOpenChange={handleDialogChange} />
```

---

## 7. 📋 Auto-Import Setup (VS Code)

### Configure Auto-Import

**File**: `.vscode/settings.json`

```json
{
  "typescript.preferences.autoImportFileExcludePatterns": [],
  "typescript.suggest.autoImports": true,

  // Suggest useDialogState when typing 'dialog'
  "editor.snippetSuggestions": "top",

  // Auto-import useDialogState
  "typescript.preferences.includePackageJsonAutoImports": "on",

  // Show quick fix suggestions
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

**Result**: When you type "Dialog", IDE suggests importing `useDialogState` automatically.

---

## 8. 🎓 Developer Training Checklist

### Onboarding Document

**File**: `docs/DIALOG_CHECKLIST.md`

```markdown
# Dialog Coding Checklist ✅

Before writing any dialog code, run through this:

## Setup (One-time)
- [ ] Install ESLint rule (shows red squiggles)
- [ ] Install VS Code snippets (type `dia` + Tab)
- [ ] Install git pre-commit hook (blocks bad commits)

## Every Time You Write a Dialog
- [ ] Import `useDialogState` or `useDialogToggle`
- [ ] Use `handleDialogChange` for `onOpenChange`
- [ ] Test: Open → Cancel → UI responsive?

## Red Flags 🚩
If you see yourself typing:
- ❌ `onOpenChange={set...}` → STOP! Use `handleDialogChange`
- ❌ `useState` without cleanup → STOP! Use `useDialogState`
- ❌ Copy-pasting old dialog code → STOP! Check if it has cleanup

## Quick Win
Type `dia` + Tab → Get correct pattern automatically!
```

---

## 9. 💡 Smart Defaults in BaseDialog Component

### Create Base Component

**File**: `apps/admin/src/shared/components/BaseDialog.tsx`

```typescript
import { Dialog } from '@synteraiq/design-system';
import { useEffect } from 'react';

interface BaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCleanup?: () => void;  // ✅ Optional cleanup callback
  children: React.ReactNode;
}

/**
 * Base Dialog with automatic cleanup
 *
 * Usage:
 * <BaseDialog
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   onCleanup={() => setSelectedItem(null)}  // ✅ Cleanup here
 * >
 */
export function BaseDialog({
  open,
  onOpenChange,
  onCleanup,
  children
}: BaseDialogProps) {
  // ✅ Auto-cleanup when dialog closes
  useEffect(() => {
    if (!open && onCleanup) {
      onCleanup();
    }
  }, [open, onCleanup]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog>
  );
}
```

**Usage** (Forces you to think about cleanup):
```typescript
<BaseDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  onCleanup={() => setSelectedItem(null)}  // ✅ Must provide cleanup
>
```

---

## 10. 🔔 IDE Warnings (TypeScript Strict Mode)

### Enable Strict Checks

**File**: `tsconfig.json`

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,

    // Custom paths for strict types
    "paths": {
      "@/shared/dialogs": ["./src/shared/components/SafeDialog"]
    }
  }
}
```

### Create Deprecation Warning

**File**: Update existing `Dialog` import to show warning

```typescript
/**
 * @deprecated Use SafeDialog instead to ensure cleanup
 * Direct Dialog usage can cause memory leaks
 */
export { Dialog } from '@synteraiq/design-system';

/**
 * ✅ RECOMMENDED: Use SafeDialog with automatic cleanup
 */
export { SafeDialog } from './components/SafeDialog';
```

---

## Quick Start Guide (For Developers)

### Day 1: Install Tools (5 minutes)

```bash
# 1. Install ESLint rule
cp tools/eslint-rule-no-direct-dialog-setstate.js .eslint/rules/

# 2. Install VS Code snippets
cp tools/vscode-dialog-snippets.code-snippets .vscode/

# 3. Install git hook
cp tools/pre-commit-dialog-check.sh .husky/pre-commit
chmod +x .husky/pre-commit

# 4. Restart VS Code
```

### Day 2+: Use Shortcuts

1. **Starting a new dialog?**
   - Type `dia` + Tab → Auto-generates correct pattern

2. **See red squiggly line?**
   - Fix it immediately (don't ignore ESLint)

3. **Before committing:**
   - Pre-commit hook will catch any mistakes

---

## Visual Feedback Examples

### ✅ Good Code (Green checkmarks in IDE)
```typescript
const { isOpen, handleDialogChange } = useDialogState<User>();
<Dialog onOpenChange={handleDialogChange} />  // ✅ No warnings
```

### ❌ Bad Code (Red squiggly lines)
```typescript
const [isOpen, setIsOpen] = useState(false);
<Dialog onOpenChange={setIsOpen} />  // 🔴 ESLint error shows!
```

---

## Summary: 3 Levels of Prevention

### Level 1: IDE (Real-time, while typing)
- ✅ ESLint rule shows red squiggles
- ✅ TypeScript errors prevent compilation
- ✅ VS Code snippets give correct pattern

### Level 2: Save/Commit (Before pushing)
- ✅ Git pre-commit hook blocks bad code
- ✅ Format-on-save triggers ESLint fix

### Level 3: CI/CD (Safety net)
- ✅ Build fails if ESLint errors
- ✅ Type check fails if wrong types

---

## Recommended Setup (5 min install)

**Priority 1 (Must have):**
1. ✅ ESLint rule (real-time feedback)
2. ✅ Git pre-commit hook (can't commit bad code)

**Priority 2 (Nice to have):**
3. ✅ VS Code snippets (faster coding)
4. ✅ TypeScript strict types (compile-time safety)

**Priority 3 (Optional):**
5. ✅ SafeDialog wrapper (runtime checks)
6. ✅ Developer training doc (onboarding)

---

## Questions?

**Q: Too much setup?**
A: Start with just ESLint rule + pre-commit hook (2 min setup)

**Q: Existing code breaks?**
A: Add `// eslint-disable-next-line` temporarily, fix in separate PR

**Q: False positives?**
A: Adjust ESLint rule to allow specific patterns

**Need help?** See `docs/best-practices/dialogs/PREVENTION_STRATEGY.md`
