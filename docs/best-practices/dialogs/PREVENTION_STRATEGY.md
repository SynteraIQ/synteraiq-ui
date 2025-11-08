# Dialog Cleanup Prevention Strategy

## Problem Overview
**Bug**: UI becomes unresponsive after closing dialogs due to stale state not being cleaned up.
**Root Cause**: Dialog `onOpenChange` handlers directly calling `setState` without cleanup logic.

---

## Prevention Strategy

### 1. ✅ Mandatory: Use `useDialogState` Hook

**Location**: `apps/admin/src/shared/hooks/useDialogState.ts`

**For dialogs WITH selected items** (Edit, Delete, etc.):
```typescript
import { useDialogState } from '@/src/shared/hooks/useDialogState';

// ✅ CORRECT
const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<User>();

// Open dialog
<Button onClick={() => handleOpen(user)}>Edit</Button>

// Dialog with auto-cleanup
<EditDialog
  open={isOpen}
  onOpenChange={handleDialogChange}  // ✅ Auto cleanup
  user={selectedItem}
/>
```

**For dialogs WITHOUT selected items** (Create dialogs):
```typescript
import { useDialogToggle } from '@/src/shared/hooks/useDialogState';

// ✅ CORRECT
const { isOpen, handleOpen, handleClose, handleDialogChange } = useDialogToggle();

<CreateDialog
  open={isOpen}
  onOpenChange={handleDialogChange}
/>
```

### 2. Manual Cleanup Pattern (When Hook Can't Be Used)

If you can't use the hook (legacy code, complex state), use this pattern:

```typescript
// ✅ CORRECT - Manual cleanup handler
const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
        setSelectedItem(null);  // Clear ALL related state
        // Clear any form fields, temporary data, etc.
    }
};

<Dialog onOpenChange={handleDialogClose}>
```

**❌ NEVER do this:**
```typescript
// ❌ WRONG - No cleanup
<Dialog onOpenChange={setIsDialogOpen}>
```

### 3. Dialog Component Internal Cleanup

For dialog components themselves, add `useEffect` to reset form state:

```typescript
// ✅ In EditUserDialog.tsx
import { useEffect } from 'react';

export function EditUserDialog({ open, onOpenChange, user }) {
    const { reset } = useForm();

    // Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            reset();  // Reset React Hook Form
            // Clear any local state
        }
    }, [open, reset]);

    return <Dialog>...</Dialog>;
}
```

---

## Implementation Checklist

### For New Dialogs

**Before merging any PR with a new dialog:**

- [ ] Does the dialog manage state (selectedItem, form data)?
- [ ] If YES: Is `useDialogState` or `useDialogToggle` being used?
- [ ] Is `onOpenChange={handleDialogChange}` used (not `setState` directly)?
- [ ] Does the dialog component have `useEffect` cleanup for forms?
- [ ] Test: Open → Cancel → Open again → Does it show fresh state?
- [ ] Test: Open → X button → UI still responsive?
- [ ] Test: Edit Item A → Cancel → Edit Item B → Shows B's data (not A)?

### For Existing Dialogs

Run this audit on existing code:

```bash
# Find all Dialog components using setState directly
grep -r "onOpenChange={set" apps/admin/
```

**If found, refactor to use cleanup handlers.**

---

## Automated Prevention

### 1. ESLint Rule (Recommended)

Create custom ESLint rule to catch this pattern:

**File**: `.eslintrc.js` or `eslint.config.js`

```javascript
module.exports = {
  rules: {
    // ... existing rules
    'no-direct-dialog-setstate': 'error',
  },
  overrides: [
    {
      files: ['**/*.tsx', '**/*.jsx'],
      rules: {
        'react/no-direct-dialog-setstate': [
          'error',
          {
            message: 'Use handleDialogChange from useDialogState hook instead of direct setState for Dialog onOpenChange'
          }
        ]
      }
    }
  ]
};
```

**Custom Rule** (`.eslint/rules/no-direct-dialog-setstate.js`):

```javascript
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct setState in Dialog onOpenChange',
      category: 'Best Practices',
    },
    messages: {
      noDirectSetState: 'Use handleDialogChange from useDialogState hook instead of direct setState for Dialog onOpenChange. This prevents memory leaks and UI unresponsiveness.',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        // Check if attribute is onOpenChange
        if (node.name.name !== 'onOpenChange') return;

        // Check if parent is Dialog component
        const parent = node.parent;
        if (parent.name.name !== 'Dialog') return;

        // Check if value is direct setState call (starts with 'set')
        const value = node.value.expression;
        if (value && value.name && value.name.startsWith('set')) {
          context.report({
            node,
            messageId: 'noDirectSetState',
          });
        }
      },
    };
  },
};
```

### 2. TypeScript Strict Types

Create a wrapper type that enforces cleanup:

**File**: `apps/admin/src/shared/types/dialog.ts`

```typescript
/**
 * Dialog state handler with mandatory cleanup
 * Use this type to ensure cleanup logic is implemented
 */
export type DialogStateHandler = {
  isOpen: boolean;
  handleOpen: (item?: any) => void;
  handleClose: () => void;
  handleDialogChange: (open: boolean) => void;  // ✅ Must use this for onOpenChange
};

/**
 * Enforces that Dialog components must receive cleanup handler
 */
export interface DialogWithCleanupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;  // Must be cleanup handler, not raw setState
  children: React.ReactNode;
}
```

### 3. Code Template

Create a VSCode snippet for new dialogs:

**File**: `.vscode/react-dialog.code-snippets`

```json
{
  "React Dialog with Cleanup": {
    "prefix": "dialog-with-cleanup",
    "body": [
      "import { useDialogState } from '@/src/shared/hooks/useDialogState';",
      "",
      "// Dialog state with auto-cleanup",
      "const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<${1:ItemType}>();",
      "",
      "// Open dialog",
      "<Button onClick={() => handleOpen(${2:item})}>Edit</Button>",
      "",
      "// Dialog with cleanup",
      "<${3:DialogComponent}",
      "  open={isOpen}",
      "  onOpenChange={handleDialogChange}  // ✅ Auto cleanup",
      "  ${4:itemProp}={selectedItem}",
      "/>"
    ],
    "description": "Create a dialog with proper cleanup using useDialogState hook"
  }
}
```

---

## Code Review Checklist

Add this to your PR review template:

### Dialog Component Review

When reviewing PRs that add or modify dialogs:

- [ ] **State Management**: Does the dialog use `useDialogState` or `useDialogToggle`?
- [ ] **Cleanup Handler**: Is `onOpenChange={handleDialogChange}` used (not raw `setState`)?
- [ ] **Dialog Component**: Does the dialog component have `useEffect` to reset forms?
- [ ] **No Stale State**: Test opening, canceling, and reopening - does state reset?
- [ ] **Memory Leaks**: Check DevTools memory profiler - no retained objects after close?
- [ ] **Multiple Opens**: Open dialog for Item A, cancel, open for Item B - shows B's data?

**Auto-fail criteria:**
- ❌ `<Dialog onOpenChange={setIsOpen}>` (direct setState)
- ❌ No cleanup logic when selectedItem exists
- ❌ Form state persists after dialog closes

---

## Testing Strategy

### Unit Tests

```typescript
// Test dialog cleanup
describe('EditUserDialog', () => {
  it('should clear state when dialog closes', () => {
    const { result } = renderHook(() => useDialogState<User>());

    // Open dialog with user
    act(() => {
      result.current.handleOpen({ id: '1', name: 'John' });
    });

    expect(result.current.isOpen).toBe(true);
    expect(result.current.selectedItem).toEqual({ id: '1', name: 'John' });

    // Close dialog
    act(() => {
      result.current.handleDialogChange(false);
    });

    // State should be cleared
    expect(result.current.isOpen).toBe(false);
    expect(result.current.selectedItem).toBe(null);  // ✅ Cleanup
  });
});
```

### Integration Tests

```typescript
// Test UI responsiveness after dialog close
describe('Users Page - Dialog Cleanup', () => {
  it('should remain responsive after closing edit dialog', async () => {
    render(<UsersPage />);

    // Open edit dialog
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);

    // Close dialog
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);

    // UI should still be interactive
    expect(editButton).toBeEnabled();  // ✅ Not frozen
    expect(editButton).toBeVisible();

    // Can open dialog again
    fireEvent.click(editButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should show fresh data when editing different items', async () => {
    render(<UsersPage />);

    // Edit user A
    fireEvent.click(screen.getAllByRole('button', { name: /edit/i })[0]);
    expect(screen.getByDisplayValue('User A')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    // Edit user B
    fireEvent.click(screen.getAllByRole('button', { name: /edit/i })[1]);
    expect(screen.getByDisplayValue('User B')).toBeInTheDocument();  // ✅ Not showing A's data
    expect(screen.queryByDisplayValue('User A')).not.toBeInTheDocument();
  });
});
```

---

## Documentation

### 1. Update Dialog Template

**File**: `TEMPLATES/DIALOG_TEMPLATE.tsx`

```typescript
/**
 * Dialog Component Template
 *
 * IMPORTANT: Always use cleanup handlers to prevent UI unresponsiveness
 * See: docs/best-practices/dialogs/PREVENTION_STRATEGY.md
 */

import { useDialogState } from '@/src/shared/hooks/useDialogState';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@synteraiq/design-system';

interface MyDialogProps {
  // Props
}

export function MyDialog(props: MyDialogProps) {
  // ✅ STEP 1: Use useDialogState for state management
  const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<ItemType>();

  // ✅ STEP 2: Use handleDialogChange for onOpenChange
  return (
    <Dialog open={isOpen} onOpenChange={handleDialogChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>My Dialog</DialogTitle>
        </DialogHeader>

        {/* Dialog content */}
      </DialogContent>
    </Dialog>
  );
}
```

### 2. Add to Onboarding Docs

**File**: `docs/CODING_STANDARDS.md`

Add section:

```markdown
## Dialog State Management

### ⚠️ Critical: Dialog Cleanup Pattern

**Problem**: Dialogs that don't clean up state cause UI unresponsiveness.

**Solution**: Always use `useDialogState` hook or manual cleanup handlers.

**Required Pattern**:
- ✅ Use `useDialogState<T>()` hook
- ✅ Use `onOpenChange={handleDialogChange}`
- ✅ Add `useEffect` cleanup in dialog components
- ❌ NEVER use `onOpenChange={setState}` directly

See: `docs/best-practices/dialogs/PREVENTION_STRATEGY.md` for full guide.
```

---

## Migration Plan for Remaining Dialogs

Based on the implementation summary, there are still **~13+ dialogs** to fix in Priority 3 files.

### Remaining Files to Fix:

1. **Integrations** (`IntegrationsIQView.tsx`)
   - Line 469: Test Email dialog
   - Line 475: Test Teams Message dialog

2. **Workflow Builder** (Various files)
   - Output configuration dialogs
   - Dynamic node dialogs

3. **Miscellaneous**
   - Any other dialogs found in audit

### Migration Steps:

1. Run audit to find all remaining dialogs:
```bash
# Find all Dialog components with direct setState
grep -rn "onOpenChange={set" apps/admin/ --include="*.tsx"
```

2. Prioritize by usage frequency:
   - High: User-facing features (Integrations)
   - Medium: Admin features (Workflow Builder)
   - Low: Rarely used dialogs

3. Batch refactor (10-15 min per dialog):
   - Add cleanup handler
   - Update onOpenChange prop
   - Add useEffect cleanup in dialog component
   - Test open/close/reopen cycle

---

## Success Metrics

Track these to ensure prevention is working:

### Code Metrics
- [ ] 100% of dialogs use `useDialogState` or cleanup handlers
- [ ] 0 ESLint violations for `no-direct-dialog-setstate`
- [ ] All dialog components have `useEffect` cleanup

### User Experience Metrics
- [ ] 0 "UI unresponsive" bug reports
- [ ] 0 "need to refresh page" support tickets
- [ ] No memory leaks in DevTools profiler

### Code Quality Metrics
- [ ] All new PRs with dialogs pass cleanup checklist
- [ ] Code review rejections for missing cleanup: 0%
- [ ] Test coverage for dialog cleanup: >80%

---

## Quick Reference Card

Print this and keep at desk:

```
╔═══════════════════════════════════════════════════════════╗
║             DIALOG CLEANUP QUICK REFERENCE                ║
╠═══════════════════════════════════════════════════════════╣
║                                                           ║
║  ✅ DO THIS (With selected item):                        ║
║                                                           ║
║    const { isOpen, selectedItem,                         ║
║            handleOpen, handleDialogChange }              ║
║         = useDialogState<User>();                        ║
║                                                           ║
║    <Dialog onOpenChange={handleDialogChange}>            ║
║                                                           ║
║  ✅ DO THIS (Without selected item):                     ║
║                                                           ║
║    const { isOpen, handleDialogChange }                  ║
║         = useDialogToggle();                             ║
║                                                           ║
║    <Dialog onOpenChange={handleDialogChange}>            ║
║                                                           ║
║  ❌ NEVER DO THIS:                                       ║
║                                                           ║
║    <Dialog onOpenChange={setIsOpen}>                     ║
║                                                           ║
║  📝 REMEMBER:                                            ║
║    - Always clear state when dialog closes               ║
║    - Add useEffect cleanup in dialog components          ║
║    - Test: Open → Cancel → Open again                    ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
```

---

## Emergency Fix Procedure

If the bug occurs again:

1. **Identify the dialog**:
   ```bash
   # Search for Dialog components without cleanup
   grep -rn "onOpenChange={set" path/to/file.tsx
   ```

2. **Quick fix**:
   ```typescript
   // Find this pattern
   const [isOpen, setIsOpen] = useState(false);
   const [selectedItem, setSelectedItem] = useState(null);

   // Add cleanup handler
   const handleDialogClose = (open: boolean) => {
       setIsOpen(open);
       if (!open) setSelectedItem(null);
   };

   // Update Dialog
   <Dialog onOpenChange={handleDialogClose}>
   ```

3. **Verify fix**:
   - Open dialog
   - Cancel
   - Try clicking other UI elements
   - Should be responsive ✅

4. **Schedule proper refactor**:
   - Add to backlog to migrate to `useDialogState`
   - Add test coverage
   - Update documentation

---

## Contact & Support

**Questions?**
- Check: `docs/best-practices/dialogs/FIX_GUIDE.md`
- Check: `apps/admin/src/shared/hooks/useDialogState.ts`
- Ask team lead

**Report issues**:
- Note which dialog is affected
- Check if cleanup handler exists
- Provide steps to reproduce
