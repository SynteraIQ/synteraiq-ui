# Quick Install: Dialog Cleanup Prevention Tools

## 🚀 5-Minute Setup

### Option 1: Minimum Setup (Recommended to start)

**1. Install Git Pre-commit Hook** (Blocks bad commits)

```bash
# Copy hook
cp tools/pre-commit-dialog-check.sh .husky/pre-commit

# Make executable
chmod +x .husky/pre-commit

# Test it
.husky/pre-commit
```

**2. Use TypeScript Safe Types** (Compile-time safety)

Already installed at:
```
apps/admin/src/shared/types/dialog-safe.ts
```

**Usage in your code:**
```typescript
import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe';

const [isOpen, setIsOpen] = useState(false);
const [selectedUser, setSelectedUser] = useState<User | null>(null);

// ✅ TypeScript forces you to provide cleanup
const handleDialogChange = createDialogCleanupHandler(
  setIsOpen,
  () => setSelectedUser(null)
);

<Dialog onOpenChange={handleDialogChange} />
```

**Done! ✅** You now have:
- Git hook prevents commits with bad patterns
- TypeScript helper makes cleanup mandatory

---

### Option 2: Full Setup (Maximum protection)

**3. Install ESLint Rule** (Red squiggles in IDE)

```bash
# Create rules directory
mkdir -p .eslint/rules

# Copy rule
cp tools/eslint-rule-no-direct-dialog-setstate.js .eslint/rules/

# Update .eslintrc.js - add this:
```

**In `.eslintrc.js`**, add:
```javascript
module.exports = {
  // ... existing config
  plugins: [..., 'local'],
  rules: {
    // ... existing rules
    'local/no-direct-dialog-setstate': 'error',
  },
};
```

**4. Install VS Code Snippets** (Type less, do it right)

```bash
# Copy snippets
cp tools/vscode-dialog-snippets.code-snippets .vscode/

# Restart VS Code
```

**Usage**: Type `dia` + Tab → Auto-generates correct pattern!

---

## 🧪 Test Your Setup

### Test Git Hook

```bash
# Create a test file with bad pattern
echo '<Dialog onOpenChange={setIsOpen}>' > test-dialog.tsx
git add test-dialog.tsx
git commit -m "test"

# Should see: ❌ ERROR: Found direct setState in Dialog onOpenChange
# ✅ If you see error, hook is working!

# Cleanup
git reset
rm test-dialog.tsx
```

### Test TypeScript Helper

Create a test file:

```typescript
import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe';
import { useState } from 'react';

function TestDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);

  // ✅ This works - has cleanup
  const handleGood = createDialogCleanupHandler(
    setIsOpen,
    () => setUser(null)
  );

  // ❌ Try using direct setState - should show in git hook
  return (
    <>
      <Dialog onOpenChange={handleGood} />  {/* ✅ Good */}
      <Dialog onOpenChange={setIsOpen} />   {/* ❌ Bad - git hook catches */}
    </>
  );
}
```

Run:
```bash
git add test-file.tsx
git commit -m "test"

# ❌ Should fail - hook catches setIsOpen!
```

---

## 📖 Usage Examples

### Example 1: Edit Dialog (Most common)

```typescript
import { useDialogState } from '@/src/shared/hooks/useDialogState';

function UsersPage() {
  // ✅ Best: Use useDialogState hook
  const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } =
    useDialogState<User>();

  return (
    <>
      <Button onClick={() => handleOpen(user)}>Edit</Button>

      <EditUserDialog
        open={isOpen}
        onOpenChange={handleDialogChange}  // ✅ Auto cleanup
        user={selectedItem}
      />
    </>
  );
}
```

### Example 2: Manual Cleanup (When hook can't be used)

```typescript
import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe';

function UsersPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({});

  // ✅ Good: Multiple cleanup functions
  const handleDialogChange = createDialogCleanupHandlerMulti(
    setIsOpen,
    [
      () => setSelectedUser(null),
      () => setFormData({})
    ]
  );

  return (
    <Dialog onOpenChange={handleDialogChange}>
      {/* ... */}
    </Dialog>
  );
}
```

### Example 3: Create Dialog (No selected item)

```typescript
import { useDialogToggle } from '@/src/shared/hooks/useDialogState';

function UsersPage() {
  // ✅ For dialogs without selected item
  const { isOpen, handleOpen, handleClose, handleDialogChange } = useDialogToggle();

  return (
    <>
      <Button onClick={handleOpen}>Create User</Button>

      <CreateUserDialog
        open={isOpen}
        onOpenChange={handleDialogChange}  // ✅ Auto cleanup
      />
    </>
  );
}
```

---

## 🔍 Troubleshooting

### Git hook not running?

```bash
# Make sure it's executable
chmod +x .husky/pre-commit

# Check if husky is installed
ls .husky/

# Test manually
.husky/pre-commit
```

### ESLint rule not showing errors?

```bash
# Restart ESLint server in VS Code
# Cmd/Ctrl + Shift + P → "ESLint: Restart ESLint Server"

# Check if rule is loaded
npx eslint --print-config src/test.tsx | grep "no-direct-dialog-setstate"
```

### TypeScript import not working?

```typescript
// Try absolute import
import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe';

// Or relative import
import { createDialogCleanupHandler } from '../../../shared/types/dialog-safe';
```

---

## 📊 Verify Setup Success

Run this checklist:

- [ ] Git hook installed: `.husky/pre-commit` exists and is executable
- [ ] TypeScript types available: `dialog-safe.ts` exists
- [ ] Can import: `import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe'`
- [ ] Git hook works: Blocks commits with `onOpenChange={setIsOpen}`
- [ ] VS Code snippets work: Type `dia` + Tab (if installed full setup)
- [ ] ESLint rule works: Shows red squiggles (if installed full setup)

---

## 🎯 Next Steps

1. **Start using hooks everywhere**:
   - New dialogs: Use `useDialogState` or `useDialogToggle`
   - Existing dialogs: Refactor gradually (use git hook to catch new ones)

2. **Share with team**:
   - Add to onboarding docs
   - Demo in team meeting
   - Add to code review checklist

3. **Monitor effectiveness**:
   - Track "UI unresponsive" bugs (should be zero)
   - Check pre-commit hook catches (should catch all mistakes)

---

## 📚 Additional Resources

- **Full Prevention Guide**: `docs/best-practices/dialogs/PREVENTION_GUIDE.md`
- **Fix Existing Issues**: `docs/best-practices/dialogs/FIX_GUIDE.md`
- **Code Review Checklist**: `tools/PR_REVIEW_CHECKLIST_DIALOGS.md`
- **useDialogState Hook**: `apps/admin/src/shared/hooks/useDialogState.ts`

---

## 🆘 Need Help?

**Quick Reference:**
```
✅ DO: <Dialog onOpenChange={handleDialogChange}>
❌ DON'T: <Dialog onOpenChange={setIsOpen}>

✅ DO: useDialogState<User>()
❌ DON'T: useState(false) without cleanup
```

**Still stuck?** Ask team lead or check examples in:
- `UsersIQView.tsx`
- `RolesListView.tsx`
- `PlaybooksIQView.tsx`
