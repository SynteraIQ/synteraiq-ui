# Pull Request Review Checklist - Dialog Components

## 🎯 Purpose
This checklist ensures all dialog components properly clean up state to prevent UI unresponsiveness and memory leaks.

---

## When to Use This Checklist

Use this checklist when reviewing PRs that:
- ✅ Add new Dialog components
- ✅ Modify existing Dialog components
- ✅ Add new modals, popups, or overlays
- ✅ Use `<Dialog>`, `<Modal>`, or similar overlay components

---

## Checklist

### 🔍 State Management

- [ ] **Uses `useDialogState` or `useDialogToggle` hook**
  - For dialogs WITH selected items (Edit, Delete): `useDialogState<T>()`
  - For dialogs WITHOUT selected items (Create): `useDialogToggle()`
  - Location: `apps/admin/src/shared/hooks/useDialogState.ts`

- [ ] **OR has manual cleanup handler** (if hook can't be used)
  ```typescript
  const handleDialogClose = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setSelectedItem(null);  // ✅ Required
    }
  };
  ```

- [ ] **NEVER uses direct setState** ❌
  ```typescript
  // ❌ This pattern should NOT exist in the code
  <Dialog onOpenChange={setIsOpen}>
  <Dialog onOpenChange={setShowDialog}>
  ```

### 🔌 Dialog Component Props

- [ ] **Uses cleanup handler for `onOpenChange`**
  ```typescript
  // ✅ Correct
  <Dialog onOpenChange={handleDialogChange}>
  <Dialog onOpenChange={handleDialogClose}>

  // ❌ Wrong
  <Dialog onOpenChange={setIsOpen}>
  ```

- [ ] **Dialog component has internal cleanup** (if applicable)
  - Has `useEffect` to reset form state when `open` changes
  - Clears any local state on close
  - Resets React Hook Form with `reset()`

### 🧪 Testing Requirements

- [ ] **Manual Testing - Basic Flow**
  1. Open dialog
  2. Click Cancel or X button
  3. UI remains responsive (can click other buttons)
  4. ✅ PASS: Can interact with page normally

- [ ] **Manual Testing - State Reset**
  1. Open dialog for Item A
  2. Cancel
  3. Open dialog for Item B
  4. ✅ PASS: Shows Item B's data (not Item A's)

- [ ] **Manual Testing - Rapid Open/Close**
  1. Open and close dialog 5 times rapidly
  2. Check browser console for errors
  3. ✅ PASS: No errors, UI responsive

- [ ] **Memory Leak Check** (Optional for large features)
  1. Open DevTools → Performance → Memory
  2. Take heap snapshot
  3. Open/close dialog 10 times
  4. Take another heap snapshot
  5. ✅ PASS: No retained dialog objects

### 📝 Code Quality

- [ ] **ESLint passes** (no `no-direct-dialog-setstate` violations)
- [ ] **TypeScript compiles** with no errors
- [ ] **Follows existing patterns** in codebase
- [ ] **Has cleanup comments** (`// ✅ Cleanup handler`)

### 📚 Documentation

- [ ] **Complex cleanup logic is commented**
- [ ] **If pattern differs from standard, explain why** in PR description

---

## Auto-Fail Criteria ⛔

**Immediately request changes if:**

1. ❌ `<Dialog onOpenChange={setState}>` (direct setState without cleanup)
2. ❌ Dialog manages selectedItem but doesn't clear it on close
3. ❌ Form state persists when reopening dialog
4. ❌ UI becomes unresponsive after closing dialog
5. ❌ Console errors when opening/closing dialog

---

## Example Patterns

### ✅ CORRECT - Using useDialogState

```typescript
import { useDialogState } from '@/src/shared/hooks/useDialogState';

const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<User>();

// Open dialog
<Button onClick={() => handleOpen(user)}>Edit</Button>

// Dialog with auto-cleanup
<EditUserDialog
  open={isOpen}
  onOpenChange={handleDialogChange}  // ✅ Auto cleanup
  user={selectedItem}
/>
```

### ✅ CORRECT - Manual cleanup

```typescript
const [isOpen, setIsOpen] = useState(false);
const [selectedItem, setSelectedItem] = useState<Item | null>(null);

// ✅ Cleanup handler
const handleDialogClose = (open: boolean) => {
  setIsOpen(open);
  if (!open) {
    setSelectedItem(null);
  }
};

<Dialog onOpenChange={handleDialogClose}>
```

### ❌ WRONG - No cleanup

```typescript
const [isOpen, setIsOpen] = useState(false);
const [selectedItem, setSelectedItem] = useState<Item | null>(null);

// ❌ No cleanup - selectedItem stays in memory
<Dialog onOpenChange={setIsOpen}>
```

---

## Review Comments Templates

Use these for providing feedback:

### Missing Cleanup Handler

```
⚠️ **Missing dialog cleanup handler**

This dialog uses `onOpenChange={setIsOpen}` which doesn't clear `selectedItem` state when the dialog closes. This can cause UI unresponsiveness.

**Required fix:**
1. Use `useDialogState` hook from `@/src/shared/hooks/useDialogState`
2. Replace `onOpenChange={setIsOpen}` with `onOpenChange={handleDialogChange}`

**Example:**
\`\`\`typescript
const { isOpen, selectedItem, handleDialogChange } = useDialogState<User>();
<Dialog onOpenChange={handleDialogChange}>
\`\`\`

**Reference:** docs/best-practices/dialogs/PREVENTION_STRATEGY.md
```

### Missing Form Reset

```
⚠️ **Dialog component missing form reset**

The dialog component should reset its form state when closing to prevent stale data.

**Required fix:**
Add `useEffect` to reset form:
\`\`\`typescript
useEffect(() => {
  if (!open) {
    reset();  // Reset React Hook Form
  }
}, [open, reset]);
\`\`\`

**Reference:** docs/best-practices/dialogs/PREVENTION_STRATEGY.md
```

### Test Case Needed

```
⚠️ **Missing dialog cleanup test**

Please add a test to verify state cleanup:
1. Open dialog with Item A
2. Cancel
3. Open dialog with Item B
4. Verify Item B's data is shown (not Item A's)

**Reference:** docs/best-practices/dialogs/PREVENTION_STRATEGY.md
```

---

## Approval Guidelines

### ✅ Approve if:
- All checklist items are checked
- No auto-fail criteria met
- Manual testing confirms UI remains responsive
- Code follows established patterns

### ⏸️ Request changes if:
- Any auto-fail criteria met
- Missing cleanup handlers
- Test cases incomplete
- Memory leaks detected

### 💬 Comment if:
- Pattern differs from standard but has valid reason
- Complex cleanup logic needs explanation
- Performance concerns with current approach

---

## Additional Resources

- **Prevention Strategy**: `docs/best-practices/dialogs/PREVENTION_STRATEGY.md`
- **Fix Guide**: `docs/best-practices/dialogs/FIX_GUIDE.md`
- **Hook Source**: `apps/admin/src/shared/hooks/useDialogState.ts`
- **VSCode Snippets**: `tools/vscode-dialog-snippets.code-snippets`
- **ESLint Rule**: `tools/eslint-rule-no-direct-dialog-setstate.js`

---

## Questions?

If unsure about any item:
1. Check existing fixed dialogs for patterns:
   - `UsersIQView.tsx` (lines 189-200)
   - `RolesListView.tsx` (lines 456-465)
   - `PlaybooksIQView.tsx` (lines 225-252)
2. Ask team lead for clarification
3. Reference prevention strategy document

---

**Last Updated**: 2025-11-04
**Maintained By**: Engineering Team
