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

#### 2. Filter and Pagination Implementation
**Status:** 🔴 Active Issue - Multiple Critical Issues
**Last Updated:** 2025-11-03
**Impact:** High - Performance, UX, data inefficiency

**Description:**
Current filter and pagination implementation has several architectural issues:

1. **Two Competing Filter Components** - Legacy and new implementations exist
   - `ProposalListFilter.tsx` (legacy): Search + Department + Status
   - `ProposalListFilter.tsx` in `ProposalsListFilters/`: Search + Status only
   - Developer confusion about which to use
   - Department filtering lost in new component

2. **Inefficient Client-Side Filtering** - Filters applied AFTER fetching all data
   - Fetch 100 proposals from server
   - Filter client-side to 25 drafts
   - Wastes bandwidth, misleading totals
   - Should use server-side filtering

3. **Unused Pagination State** - Context creates pagination state that components ignore
   ```typescript
   // ❌ Context sets but never used:
   const [currentPage, setCurrentPage] = useState(1);
   const [pageSize, setPageSize] = useState(100);

   // ✅ Components actually use:
   const [itemsToShow, setItemsToShow] = useState(50);
   const displayedItems = items.slice(0, itemsToShow);
   ```

4. **Filters Not Persisted in URL** - Refresh loses filter state
   - Can't share filtered views
   - Poor UX for bookmarking
   - Browser back button doesn't restore filters

5. **Inconsistent Search Implementation**
   - ✅ Approvals: Debounced search (300ms) + server-side
   - ❌ Proposals: No debounce, client-side only
   - Different patterns confuse developers

6. **Missing Filter UI** - No visual indication of active filters
   - ApprovalsList has no filter chips
   - ProposalsList has no integrated filter UI
   - Users unaware of active filters

**Affected Files:**
- `/src/features/capex/proposals/ui/ProposalsList/ProposalsList.tsx`
- `/src/features/capex/approvals/ui/ApprovalsList/ApprovalsList.tsx`
- `/src/capex/providers/ProposalIQContext.tsx`
- `/src/capex/providers/ApprovalIQContext.tsx`
- `/src/features/capex/proposals/api/useFetchCapexProposals.ts`

**Current Implementation (Flawed):**
```typescript
// ❌ Client-side filtering after fetch
const filteredProposals = useMemo(() => {
  if (!activeFilter) return proposals;
  return proposals.filter(p => p.status === activeFilter);
}, [proposals, activeFilter]);

// ❌ No URL persistence
const [activeFilter, setActiveFilter] = useState<string | null>(null);

// ❌ Hardcoded infinite scroll
const [itemsToShow, setItemsToShow] = useState(50);
```

**Recommended Pattern:**
```typescript
// ✅ Server-side filtering with URL state
const [searchParams, setSearchParams] = useSearchParams();
const status = searchParams.get('status') || 'all';
const search = searchParams.get('search') || '';

// ✅ Pass to API hook
const { data } = useFetchProposals({
  status: status !== 'all' ? status : undefined,
  search: debouncedSearch,
  page,
  page_size: 50
});

// ✅ Use React Query pagination
const { data, fetchNextPage, hasNextPage } = useInfiniteQuery(...);
```

**Quick Wins:**
1. **Unify filter components** (1-2 days) - 🟡 TODO
   - Keep newer component
   - Add department filter back
   - Remove legacy component

2. **Add debounced search to proposals** (2-3 hours) - ✅ DONE (Commit: a7db26ee)
   - ✅ Added useDebounce hook (300ms delay)
   - ✅ Integrated with useFetchCapexProposals
   - ✅ Server-side search now working

3. **Add filter UI chips** (1 day) - 🟡 TODO
   - Show active filters visually
   - Allow quick removal

4. **Remove unused pagination state** (4 hours) - ✅ DONE (Commit: 14a46c3a)
   - ✅ Removed currentPage, pageSize, totalPages state from both contexts
   - ✅ Removed handlePageChange, handlePageSizeChange functions
   - ✅ Hardcoded page: 1, page_size: 100 for client-side filtering
   - ✅ Cleaned 62 lines of dead code
   - ✅ Reduced context re-render dependencies

**Major Refactoring Needed - Metadata-Driven Architecture:**

**STRATEGY: Implement metadata-driven filter system instead of hardcoded filters**

This approach eliminates hardcoded filter options and enables dynamic, self-documenting APIs:

**Phase 1: Backend Metadata Service (1 week)**
- [ ] Create `FilterMetadataService` in `core_platform/services/search/`
- [ ] Define `FilterDescriptor`, `SearchMetadata`, `ResourceMetadata` models
- [ ] Implement resource metadata registry
- [ ] Create metadata endpoints: `GET /api/v1/metadata/{resource_name}`
- [ ] Define proposal resource metadata with filters:
  - Status (enum): draft, pending_approval, approved, rejected, on_hold
  - Department (reference): Fetch from departments endpoint
  - Priority (enum): high, medium, low
  - Category (enum): budgeted, unbudgeted
  - Amount (number-range): min/max with currency format
  - Date ranges: created_at, updated_at
- [ ] Add metadata endpoints to API router

**Phase 2: Frontend Metadata Integration (3-4 days)**
- [ ] Create `useResourceMetadata` hook to fetch metadata
- [ ] Create filter type components:
  - `EnumFilter` - Single/multi-select dropdowns
  - `NumberRangeFilter` - Min/max inputs with sliders
  - `DateRangeFilter` - Date pickers with presets
  - `ReferenceFilter` - Autocomplete from related resources
- [ ] Create `DynamicFilterBar` component that builds UI from metadata
- [ ] Add filter chips showing active filters
- [ ] Implement "Clear all filters" functionality

**Phase 3: Server-Side Filtering (1 week)**
- [ ] Update API hooks to pass filters to backend
- [ ] Update backend search endpoints to apply filters server-side
- [ ] Implement proper pagination with cursor/offset
- [ ] Add filter count/aggregations to responses

**Phase 4: URL State Persistence (2-3 days)**
- [ ] Use URL search params for filter state
- [ ] Implement filter serialization/deserialization
- [ ] Support shareable filtered views
- [ ] Browser back/forward support

**Benefits of Metadata-Driven Approach:**
- ✅ Self-documenting APIs - Frontend discovers capabilities automatically
- ✅ No frontend changes needed when adding new filters
- ✅ Consistent UX across all list pages
- ✅ Type-safe filter inputs with validation
- ✅ Easy to extend with new filter types
- ✅ Backend controls what's filterable (security + performance)

**Additional Use Cases for Metadata:**

1. **Budget Movement Type Configurations** 🆕
   - Currently hardcoded in `BudgetMovementsView.tsx` (labels, colors, icons)
   - Should fetch from: `GET /budget/metadata/movement-types`
   - Includes: type, label, color, bgColor, icon, description, sort_order
   - Benefits: Add new movement types without frontend deployment
   - Related: Proposal status types, workflow step types, approval action types

2. **Status Type Configurations**
   - Proposal statuses (draft, pending, approved, rejected, etc.)
   - Workflow step statuses
   - Approval action statuses
   - Each with display labels, colors, icons, valid transitions

3. **Entity Display Metadata**
   - Table column configurations
   - Card layouts for different entity types
   - Form field ordering and grouping

**Design Reference:**
- Comprehensive design doc: `/docs/api/SEARCH_FILTER_METADATA_DESIGN.md` (1357 lines)
- Includes: API contracts, data models, implementation guides, examples

**References:**
- Detailed analysis: `/tmp/filter_pagination_analysis.md`
- Flow diagrams: `/tmp/filter_pagination_flow.md`
- Design document: `/docs/api/SEARCH_FILTER_METADATA_DESIGN.md`

---

#### 3. React Query Cache Invalidation Patterns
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

#### 4. Dialog State Management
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

#### 5. Type Safety in API Responses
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

#### 6. Functional Imports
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

#### 7. Test File Organization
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

#### 8. Excessive Console Logging
**Status:** 🟡 Cleanup Needed
**Last Updated:** 2025-11-03
**Impact:** Low - Performance, production logs bloat

**Description:**
Found **36 console.log/error/warn statements** in CapEx features code. Many are debug logs that should be removed or converted to proper logging.

**Examples:**
```typescript
// ❌ Debug logs in production code
console.log('📋 [FormProposal] AOP Projects State:', { ... });
console.log('🔄 [FormProposal] Computing aopProjectOptions:', { ... });
console.log('═══════════════════════════════════════════════════════════');
```

**Problematic Locations:**
- `FormProposal.tsx` - **23 console.log statements** (form debugging)
- `InternalCrossUtilDialog.tsx` - Project selection logging
- `useApprovalsApi.ts` - Temporal signal logging
- Various error handlers using `console.error` without proper error tracking

**Recommended Approach:**
```typescript
// ✅ GOOD - Use proper logging utility
import { logger } from '@/src/shared/utils/logger';

logger.debug('FormProposal: AOP Projects State', { ... });
logger.error('Failed to allocate budgets', error, { context: { ... } });

// ✅ GOOD - Remove debug logs before committing
// (Development-only logs should be removed)

// ✅ GOOD - Use error tracking service
Sentry.captureException(error, {
  extra: { proposalId, userId }
});
```

**Action Items:**
- [ ] Create logging utility (logger.ts) with levels (debug, info, warn, error)
- [ ] Remove development console.logs from FormProposal (23 instances)
- [ ] Convert console.error to proper error tracking
- [ ] Add ESLint rule to prevent console.log in commits
- [ ] Document when console logging is acceptable (e.g., CLI tools, scripts)

---

#### 9. Duplicate API Hook Files
**Status:** 🔴 Dead Code
**Last Updated:** 2025-11-03
**Impact:** Low - Confusion, bloat

**Description:**
Found duplicate API hook files with both `.ts` and `.tsx` extensions. These appear to be duplicates from refactoring, and **neither is being used**.

**Affected Files:**
```
/features/shared/auth/api/useMutateCreateDepartment.ts   (1.6K, Oct 31)
/features/shared/auth/api/useMutateCreateDepartment.tsx  (1.3K, Nov 1)  ⚠️ DUPLICATE

/features/shared/auth/api/useMutateCreateRole.ts         (1.4K, Oct 31)
/features/shared/auth/api/useMutateCreateRole.tsx        (1.1K, Nov 1)  ⚠️ DUPLICATE

/features/shared/auth/api/useDeleteDepartment.tsx        (exists)
/features/shared/auth/api/useMutateUpdateDepartment.tsx  (exists)
/features/shared/auth/api/useMutateUpdateRole.tsx        (exists)
```

**Issue:**
- Inconsistent file extensions (.ts vs .tsx)
- API hooks don't use JSX, should all be `.ts`
- Grep shows **neither duplicate is imported anywhere** - both are dead code

**Action Items:**
- [ ] Check which file has the correct implementation
- [ ] Delete duplicate files
- [ ] Standardize all API hooks to `.ts` extension (no JSX used)
- [ ] Search for other potential duplicates
- [ ] Add pre-commit check for duplicate filenames

---

#### 10. Inconsistent File Naming
**Status:** 🟡 Standardization Needed
**Last Updated:** 2025-11-03
**Impact:** Low - Developer experience

**Description:**
API hooks have inconsistent naming patterns:

**Pattern 1: Descriptive naming (Preferred)**
- `useFetchCapexProposals.ts`
- `useMutateDeleteProposal.ts`
- `useFetchDepartmentMembers.ts`

**Pattern 2: Generic naming**
- `use-fetch-permissions.ts` (kebab-case, inconsistent)
- `auth-api.ts` (aggregated file)
- `chat-api.ts` (aggregated file)

**Inconsistencies:**
1. Mix of camelCase (`useFetch`) and kebab-case (`use-fetch`)
2. Some files group multiple hooks (auth-api.ts), others are 1-file-1-hook
3. Extension inconsistency (.ts vs .tsx for non-JSX code)

**Recommended Pattern:**
```
✅ GOOD: One hook per file, camelCase, .ts extension
- useFetchProposals.ts
- useMutateCreateProposal.ts
- useMutateDeleteProposal.ts

❌ BAD: Mixed patterns
- use-fetch-proposals.ts  (kebab-case)
- proposals-api.tsx        (grouped, wrong extension)
```

**Action Items:**
- [ ] Document naming convention in developer guide
- [ ] Gradually refactor to consistent pattern
- [ ] Add linting rule for file naming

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

### ✅ Edit Proposal Form Not Initializing
**Resolved:** 2025-11-03
**Commit:** `116be22e`

Edit proposal form fields (Department, AOP Project, Budget Available) not showing values on initial load.

**Root Cause:**
Form initialization happening before required data (departments, AOP projects) loaded from API.

**Solution:**
- Added `isLoadingDepartments` check before form initialization
- Enhanced loading UI with specific messages ("Loading departments...", "Loading AOP projects...")
- Updated useEffect dependency array to include `isLoadingDepartments`
- Form now waits for all required data before initializing

**Files Changed:**
- `FormProposal.tsx:178-181` - Added departments loading check
- `FormProposal.tsx:880-902` - Enhanced loading states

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
