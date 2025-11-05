# Dialog State Cleanup - Systemic Fix Guide

## 🐛 The Bug

**Symptom**: UI becomes unresponsive after closing dialogs (Edit, Add, Delete, etc.), requiring hard refresh

**Root Cause**: Dialog state not properly cleaned up when dialog closes

## ❌ Problematic Pattern (22+ instances found)

```tsx
// BAD - No cleanup
const [showDialog, setShowDialog] = useState(false);
const [selectedItem, setSelectedItem] = useState<Item | null>(null);

<SomeDialog
    open={showDialog}
    onOpenChange={setShowDialog}  // ❌ Only closes dialog, doesn't clear selectedItem
    item={selectedItem}  // ❌ Stays in memory!
/>
```

**What breaks**:
- `selectedItem` stays in memory (stale reference)
- Form state persists across opens
- Event listeners might not cleanup
- Focus traps might persist
- Body scroll locks might remain
- → **UI becomes unresponsive**

## ✅ Correct Pattern (2-Layer Cleanup)

### Layer 1: Parent Component Cleanup

```tsx
// GOOD - With cleanup
const [showDialog, setShowDialog] = useState(false);
const [selectedItem, setSelectedItem] = useState<Item | null>(null);

// ✅ Cleanup handler
const handleDialogClose = (open: boolean) => {
    setShowDialog(open);
    if (!open) {
        setSelectedItem(null);  // ✅ Clear stale state
    }
};

<SomeDialog
    open={showDialog}
    onOpenChange={handleDialogClose}  // ✅ Proper cleanup
    item={selectedItem}
/>
```

### Layer 2: Dialog Component Cleanup

```tsx
// Inside dialog component
import { useEffect } from 'react';

function SomeDialog({ open, onOpenChange, item }) {
    const { reset } = useForm(...);

    // ✅ Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            reset();  // Clear form state
            // Clear any local state
        }
    }, [open, reset]);

    return <Dialog>...</Dialog>;
}
```

## 📋 All Affected Files (Found 22+)

### ✅ FIXED:
1. ✅ `apps/admin/app/[slug]/(governance)/users/views/UsersIQView.tsx` - EditUserDialog
2. ✅ `packages/compliance-iq/src/ui/user/EditUserDialog.tsx` - Form cleanup
3. ✅ `packages/compliance-iq/src/ui/user/AddUserDialog.tsx` - Form cleanup
4. ✅ `packages/compliance-iq/src/ui/user/InviteUserDialog.tsx` - Form cleanup

### ⚠️ NEEDS FIX:

#### Governance Section:
5. ⚠️ `apps/admin/app/[slug]/(governance)/users/views/UsersIQView.tsx`
   - Line 638: `setShowAddUserDialog` - Missing cleanup
   - Line 647: `setShowInviteUserDialog` - Missing cleanup

6. ⚠️ `apps/admin/app/[slug]/(governance)/departments/views/DepartmentsIQView.tsx`
   - Line 392: `setIsDeleteDialogOpen` + `selectedDepartment`
   - Line 426: `setIsCreateDialogOpen` - Might be OK (no selection)
   - Line 495: `setIsEditDialogOpen` + `selectedDepartment`

7. ⚠️ `apps/admin/app/[slug]/(governance)/workspaces/views/WorkspacesListView.tsx`
   - Line 280: `setIsCreateDialogOpen`
   - Line 297: `setIsEditDialogOpen` + `selectedWorkspace`

8. ⚠️ `apps/admin/app/[slug]/(governance)/roles/views/RolesListView.tsx`
   - Line 459: `setIsCreateDialogOpen` - Likely OK
   - Line 469: `setIsEditDialogOpen` + `selectedRole`

#### Playbooks Section:
9. ⚠️ `apps/admin/app/[slug]/playbooks/views/PlaybooksIQView.tsx`
   - Line 394: `setIsDeleteDialogOpen` + `selectedPlaybook`
   - Line 423: `setIsSeedDialogOpen`
   - Line 519: `setIsCreateDialogOpen`

#### CapEx/Proposals:
10. ⚠️ `apps/admin/src/features/capex/proposals/ui/FormProposal.tsx`
    - Line 1471: `setShowAutofillDialog`

#### Workflow/Automation:
11. ⚠️ `apps/admin/app/[slug]/(automation)/runs/views/WorkflowRunsIQView.tsx`
    - Line 257: `setIsDetailOpen` + `selectedRun`

12. ⚠️ `apps/admin/src/features/shared/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder.tsx`
    - Line 943: `setOutputDialogOpen`

13. ⚠️ `apps/admin/src/features/shared/workflow-builder/nodes/dynamic/DynamicNode.tsx`
    - Line 571: `setDialogOpen`

#### Knowledge/Tags:
14. ⚠️ `apps/admin/src/shared/providers/KnowledgeDocumentIQContext.tsx`
    - Line 326: `setUpdateTagsOpen` + selected documents

#### Integrations:
15. ⚠️ `apps/admin/app/[slug]/(integrations)/integrations/views/IntegrationsIQView.tsx`
    - Line 469: `setIsTestEmailDialogOpen`
    - Line 475: `setIsTestTeamsMessageDialogOpen`

#### Other:
16. ⚠️ `apps/admin/src/features/shared/workspace/ui/WorkspacesList.tsx`
    - Line 299: `setDeleteDialogOpen` + selected workspace

17. ⚠️ `apps/admin/app/speech/page.tsx`
    - Line 194: `setDialogOpen`

## 🔧 Step-by-Step Fix Process

### For Files WITH selected entity:

```tsx
// 1. Find the pattern
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [selectedItem, setSelectedItem] = useState<Item | null>(null);

// 2. Add cleanup handler
const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
        setSelectedItem(null);  // ✅ Add this
    }
};

// 3. Update dialog usage
<SomeDialog
    open={isDialogOpen}
    onOpenChange={handleDialogClose}  // ✅ Change from setIsDialogOpen
    item={selectedItem}
/>

// 4. Update success handlers
const handleSuccess = async () => {
    await doSomething();
    handleDialogClose(false);  // ✅ Use cleanup handler
    refetch();
};
```

### For Dialog Components:

```tsx
// Add this to every dialog component
import { useEffect } from 'react';

export function SomeDialog({ open, onOpenChange, ... }) {
    const { reset } = useForm(...);

    // ✅ Add cleanup effect
    useEffect(() => {
        if (!open) {
            reset();
            // Clear any local state
        }
    }, [open, reset]);

    return <Dialog>...</Dialog>;
}
```

## 📊 Priority Order

### Critical (User-facing CRUD):
1. **Users page** - ✅ Fixed
2. **Departments page** - ⚠️ High priority
3. **Workspaces page** - ⚠️ High priority
4. **Roles page** - ⚠️ High priority
5. **Playbooks page** - ⚠️ High priority

### High (Frequent operations):
6. **Proposals/FormProposal** - ⚠️ High priority
7. **Workflow Runs** - ⚠️ High priority
8. **Knowledge/Tags** - ⚠️ Medium priority

### Medium (Less frequent):
9. **Integrations** - ⚠️ Medium priority
10. **Workflow Builder** - ⚠️ Medium priority

## 🧪 Testing Checklist

For each fixed dialog:
- [ ] Open dialog → Click Cancel → Try opening again → Should work
- [ ] Open dialog → Click X button → Try opening again → Should work
- [ ] Open dialog → Submit successfully → Try opening again → Should work
- [ ] Edit item A → Cancel → Edit item B → Should show B's data, not A's
- [ ] Open/close rapidly → UI should remain responsive
- [ ] Check browser console → No errors
- [ ] Check React DevTools → No memory leaks

## 📝 Future Prevention

### 1. Create a reusable hook:

```tsx
// hooks/useDialogState.ts
export function useDialogState<T = any>() {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<T | null>(null);

    const handleOpen = (item?: T) => {
        if (item) setSelectedItem(item);
        setIsOpen(true);
    };

    const handleClose = () => {
        setIsOpen(false);
        setSelectedItem(null);  // ✅ Auto cleanup
    };

    const handleDialogChange = (open: boolean) => {
        if (!open) handleClose();
        else setIsOpen(true);
    };

    return {
        isOpen,
        selectedItem,
        handleOpen,
        handleClose,
        handleDialogChange
    };
}

// Usage:
const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<User>();

<SomeDialog
    open={isOpen}
    onOpenChange={handleDialogChange}  // ✅ Auto cleanup
    item={selectedItem}
/>
```

### 2. Update dialog template:

File: `apps/admin/TEMPLATES/DIALOG_TEMPLATE.tsx`

Add cleanup pattern to template so all new dialogs follow best practices.

### 3. Add linting rule:

Consider adding ESLint rule to catch pattern:
```js
// Warn on: onOpenChange={set[A-Z]}
// Suggest: onOpenChange={handle[A-Z]Close}
```

## 🎯 Success Metrics

- ✅ No more "unresponsive UI" reports
- ✅ No more hard refresh required
- ✅ Improved user experience
- ✅ Cleaner codebase
- ✅ Pattern established for future dialogs
