# Technical Debt - SynteraIQ UI

This document tracks known technical debt, workarounds, and areas requiring refactoring in the UI codebase.

## Purpose

- Document known issues that need addressing
- Track workarounds and their reasons
- Plan future improvements
- Prevent regression of fixed issues

---

## Active Tech Debt

### High Priority

#### 1. Search Params Navigation Pattern
**Status:** 🔴 Active Issue
**Last Updated:** 2025-11-03
**Impact:** Medium - Inconsistent navigation, browser back button issues

**Description:**
Multiple navigation patterns exist across the codebase:
- Some components use URL search params for state (legacy)
- Some use IQ Panel system with `updateActiveView()` (preferred)
- Inconsistent handling of edit/detail views

**Example Locations:**
- `ProposalsList` - Fixed to use IQ Panel callbacks
- `EditProposalView` - Fixed to use `updateActiveView()`

**Preferred Pattern:**
```typescript
// ✅ GOOD - IQ Panel system
const handleEdit = (id: string) => {
  updateActiveView('edit-proposal', { proposalId: id });
};

const handleBack = () => {
  updateActiveView('list-proposals');
};

// ❌ BAD - Search params
const handleEdit = (id: string) => {
  router.push(`?view=edit&id=${id}`);
};
```

**Action Items:**
- [ ] Audit all list/detail/edit views for search param usage
- [ ] Create migration guide for search params → IQ Panel
- [ ] Update documentation with preferred patterns

---

#### 2. React Query Cache Invalidation Patterns
**Status:** 🟡 Needs Standardization
**Last Updated:** 2025-11-03
**Impact:** Medium - UI not reflecting server state changes

**Description:**
After mutations, related queries need invalidation to update UI. Current implementation is inconsistent - some mutations invalidate properly, others don't.

**Example Fixed:**
```typescript
// Department member mutations now invalidate both specific and list queries
onSuccess: (_, variables) => {
  queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
  queryClient.invalidateQueries({ queryKey: ['departments'] }); // Updates member count
  toast.success('Member added successfully');
}
```

**Known Issues:**
- Department member count not updating without refresh (✅ FIXED)
- Other mutations may have similar issues

**Action Items:**
- [ ] Audit all mutation hooks for proper invalidation
- [ ] Document standard invalidation patterns
- [ ] Create helper for common invalidation scenarios

---

#### 3. Dialog State Management
**Status:** 🟢 Pattern Established
**Last Updated:** 2025-11-03
**Impact:** High - UI freezing, poor UX

**Description:**
Dialogs closing during pending mutations cause UI to freeze, requiring hard refresh.

**Root Cause:**
Dialog `onClose` handlers didn't check mutation state before closing.

**Solution Pattern:**
```typescript
const handleClose = () => {
  // Prevent closing while mutation is in progress
  if (createMutation.isPending) return;

  // Reset form state
  // ...

  onClose();
};

// In render:
<Button
  onClick={handleClose}
  disabled={createMutation.isPending}  // Also disable button
>
  Cancel
</Button>
```

**Fixed Locations:**
- ✅ CreateApprovalMatrixDialog
- ✅ EditApprovalMatrixDialog

**Action Items:**
- [ ] Audit all dialogs for this pattern
- [ ] Create reusable `useDialogState` hook with built-in mutation handling
- [ ] Add to component template/checklist

---

### Medium Priority

#### 4. Type Safety in API Responses
**Status:** 🟡 Ongoing
**Last Updated:** 2025-11-03
**Impact:** Medium - Runtime errors, difficult debugging

**Description:**
API response parsing sometimes uses `Type[Any]` or loose typing, making it difficult to catch breaking changes.

**Example Issues:**
- Pagination response format changed, caused runtime errors
- Workflow API response structure changed without type safety

**Action Items:**
- [ ] Audit API hooks for proper typing
- [ ] Use Zod or similar for runtime validation
- [ ] Never use `Type[Any]` (from global CLAUDE.md rules)
- [ ] Generate types from OpenAPI spec

---

#### 5. Functional Imports
**Status:** 🟡 Code Style Issue
**Last Updated:** 2025-11-03
**Impact:** Low - Code consistency

**Description:**
Per user's global rules: "Do not use functional imports - all imports should be at the top of the file"

Some files still have function-level imports for lazy loading or circular dependency workarounds.

**Example:**
```typescript
// ❌ BAD
async function someFunction() {
  const { Service } = await import('./service');
  // ...
}

// ✅ GOOD
import { Service } from './service';

async function someFunction() {
  // ...
}
```

**Action Items:**
- [ ] Grep for function-level imports
- [ ] Refactor to top-level imports
- [ ] Fix any circular dependencies properly

---

### Low Priority

#### 6. Test File Organization
**Status:** 🟡 Needs Cleanup
**Last Updated:** 2025-11-03
**Impact:** Low - Organization only

**Description:**
Per user's global rules: "Make sure that do not create test files at root level and documents"

Test files should be colocated with source or in proper test directories.

**Action Items:**
- [ ] Audit for root-level test files
- [ ] Move to proper locations (e.g., `__tests__` or colocated)

---

## Resolved Tech Debt

### ✅ Dialog UI Freezing on Cancel
**Resolved:** 2025-11-03
**Commit:** `545bf654`

Fixed approval matrix dialogs freezing when clicking Cancel during pending mutations.

**Solution:**
- Added `isPending` check in `handleClose()`
- Disabled Cancel button during mutations
- Applied to both Create and Edit dialogs

---

### ✅ Department Member Count Not Updating
**Resolved:** 2025-11-03
**Commit:** Not yet committed (staged)

Fixed member count not updating in department list after adding/removing members.

**Solution:**
- Added `queryClient.invalidateQueries({ queryKey: ['departments'] })` to mutations
- Updates both the member list AND the parent department count

---

### ✅ Edit Proposal Cancel Not Closing Form
**Resolved:** 2025-11-03
**Commits:** `d800a763`, `3fe380bd`

Edit proposal form's cancel button wasn't working, then navigation broke entirely.

**Solution:**
- Changed from URL navigation to IQ Panel system
- Added `onEditProposal` callback to ProposalsList
- Used `updateActiveView()` instead of `router.push()`

---

### ✅ Download ZIP Authentication
**Resolved:** 2025-11-03
**Commits:** `cbb87fbd`, `9ff60bbe`, `eb23f39a`

Proposal attachment downloads failing with "not authenticated" error.

**Solution:**
- URL-encoded JWT token in query parameter
- Created `get_current_user_for_download()` in auth dependencies
- Created `resolve_context_for_download()` for consistent context resolution
- Maintains same endpoint structure as other endpoints

---

## Patterns & Best Practices

### React Query Invalidation
```typescript
// After mutations, invalidate related queries
onSuccess: (data, variables) => {
  // Invalidate specific item
  queryClient.invalidateQueries({
    queryKey: ['resource', variables.id]
  });

  // Invalidate list
  queryClient.invalidateQueries({
    queryKey: ['resources']
  });

  // Invalidate parent resources if nested
  if (variables.parentId) {
    queryClient.invalidateQueries({
      queryKey: ['parent-resources', variables.parentId]
    });
  }
}
```

### Dialog Mutation Handling
```typescript
const handleClose = () => {
  // ALWAYS check mutation state first
  if (mutation.isPending) return;

  // Reset form state
  resetForm();

  // Call parent close
  onClose();
};

// Disable close actions during mutations
<Button onClick={handleClose} disabled={mutation.isPending}>
  Cancel
</Button>
```

### IQ Panel Navigation
```typescript
// Use callback-based navigation, not URL manipulation
const handleNavigate = (view: string, params?: Record<string, any>) => {
  updateActiveView(view, params);
};

// Prefer callbacks over URL navigation
interface ListProps {
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
}
```

---

## Contributing

When adding to this document:

1. **Use Status Indicators:**
   - 🔴 Active Issue - Needs immediate attention
   - 🟡 Needs Work - Planned but not urgent
   - 🟢 Pattern Established - Template available
   - ✅ Resolved - Moved to "Resolved" section

2. **Include:**
   - Clear description of the issue
   - Impact assessment
   - Example code (good/bad)
   - Action items with checkboxes
   - Related commits when resolved

3. **Update Regularly:**
   - Move resolved items to "Resolved" section
   - Update "Last Updated" dates
   - Add new issues as discovered
   - Link to commits/PRs

---

## References

- [IQ Panel Implementation](./iq-panel-implementation.md)
- [API Integration Patterns](./API_INTEGRATION.md)
- [TypeScript Types Guide](./TYPESCRIPT_TYPES.md)
- [Design System Usage](./DESIGN_SYSTEM_USAGE.md)
