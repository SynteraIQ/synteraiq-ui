# Code Cleanup & Technical Debt

This document tracks technical debt, temporary solutions, and areas requiring refactoring.

## Table of Contents
- [Terminology & Naming](#terminology--naming)
- [Playbook Fallback Logic](#playbook-fallback-logic)
- [Navigation & Routing](#navigation--routing)
- [API & Backend Alignment](#api--backend-alignment)
- [UI/UX Improvements](#uiux-improvements)
- [Code Quality](#code-quality)

---

## Terminology & Naming

### ✅ DECISION: Keep "Playbook" as Technical Term

**Status:** Resolved - No action needed

**Decision:**
- **User-facing labels**: "AI Assistants" (in navigation, buttons, dialogs)
- **Technical/Code**: "playbook" (types, API endpoints, database, internal logic)
- **URL structure**: Keep `/playbooks/*` (established, no need to change)

This follows common practice of having user-friendly UI labels while maintaining consistent technical terminology in the codebase.

**Files maintaining playbook terminology:**
- All TypeScript types and interfaces
- All API hooks in `apps/admin/src/features/playbooks/api/`
- Backend routes: `/api_gateway/routers/playbooks/`
- Database tables and models
- URL routes: `/playbooks/{slug}`

**No changes needed - this is the correct approach.**

---

## Playbook Fallback Logic

### Hardcoded CapEx Fallback Playbook

**Issue:** Multiple locations have hardcoded CapEx fallback to prevent "Playbook Required" errors

**Locations:**
1. `apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx:44-58`
2. `apps/admin/app/[slug]/playbooks/[playbookSlug]/page.tsx:34-48`

**Fallback Object:**
```typescript
const effectivePlaybook = playbook || {
  id: 'capex-fallback',
  account_id: '',
  name: 'AI CapEx Assistant',
  code: 'CAPEX',
  slug: 'capex',
  version: '1.0',
  domain: 'finance',
  description: 'Capital Expenditure Management',
  is_custom: false,
  status: 'active',
  manifest: {},
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};
```

**Problems:**
- Duplicated code across multiple files
- Hardcoded values that could become stale
- Assumes CapEx is always available
- No error handling if playbook genuinely doesn't exist

**Recommendation:**
1. Create a shared `usePlaybookWithFallback()` hook
2. Move fallback logic to centralized location
3. Add proper error boundaries for genuine missing playbooks
4. Consider loading states instead of fallbacks
5. Add telemetry to track when fallbacks are used

**Priority:** High (affects user experience and error handling)

---

## Navigation & Routing

### ~~Dual Navigation Systems~~ ✅ RESOLVED

**Issue:** ~~Two separate navigation systems exist~~ **FIXED**

**Solution Implemented (2025-10-31):**
- ✅ Audited both navigation systems
- ✅ Confirmed old Sidebar.tsx was NOT being used
- ✅ Removed `apps/admin/src/ui/Sidebar.tsx` (253 lines)
- ✅ Removed `apps/admin/src/providers/SidebarContext.tsx` (unused context)
- ✅ LeftNav is the canonical navigation system

**Current State:**
- Single navigation system: LeftNav
- Used in IQPanelWrapper for all pages
- Clean, no duplication

**Files Removed:**
- `apps/admin/src/ui/Sidebar.tsx`
- `apps/admin/src/providers/SidebarContext.tsx`

**Priority:** ~~High~~ **COMPLETED**

### Workspaces Hidden But Still Accessible

**Issue:** Workspaces hidden from UI but routes still exist

**Current State:**
- Navigation items commented out in `useNavItems.ts:118-124`
- Routes at `/[slug]/workspaces` still functional
- WorkspaceIQProvider and context still in use
- Department assignments still reference workspaces

**Files:**
- `apps/admin/app/[slug]/workspaces/` (entire directory)
- `apps/admin/src/providers/WorkspaceIQContext.tsx`
- `apps/admin/src/features/workspace/` (entire feature directory)

**Recommendation:**
1. **Decision Required**: Remove workspaces entirely or keep as admin-only feature?
2. If removing:
   - Remove workspace routes
   - Remove workspace-related API hooks
   - Update database to remove workspace references
   - Migrate department assignments
3. If keeping:
   - Add admin-only navigation toggle
   - Document workspace usage
   - Add proper access controls

**Priority:** Medium (functional but confusing)

---

## API & Backend Alignment

### Inconsistent API Response Patterns

**Issue:** Different API endpoints use different response wrapping

**Examples:**
```typescript
// Pattern 1: ServiceResult wrapper
{ success: true, data: {...}, message: "..." }

// Pattern 2: Direct data
{ data: {...} }

// Pattern 3: Data array
[{...}, {...}]
```

**Affected Areas:**
- Proposal search endpoints
- AOP project endpoints
- Budget allocation endpoints

**Recommendation:**
1. Standardize on one response format (ServiceResult)
2. Update all API client functions
3. Update all frontend hooks to handle consistent format
4. Add TypeScript types for all API responses

**Priority:** Medium (affects maintainability)

### Query Invalidation Strategy

**Issue:** Inconsistent query invalidation patterns across mutations

**Current Patterns:**
1. Broad invalidation: `queryClient.invalidateQueries({ queryKey: ['proposals'] })`
2. Targeted invalidation: `queryClient.invalidateQueries({ queryKey: ['proposals', playbookSlug, workspaceSlug] })`
3. Multiple invalidations for same data

**Recent Fix:**
- Fixed approval matrix freeze by using targeted invalidation (commit: TBD)

**Files to Review:**
- `apps/admin/src/features/proposals/api/*.ts`
- `apps/admin/src/features/budget/api/*.ts`
- `apps/admin/src/features/approvals/api/*.ts`

**Recommendation:**
1. Document query key structure for all entities
2. Create helper functions for common invalidation patterns
3. Audit all mutations and use targeted invalidation
4. Add comments explaining invalidation strategy

**Priority:** High (affects performance and UX)

---

## UI/UX Improvements

### Submenu Rendering Architecture

**Issue:** Unclear submenu rendering responsibility

**Current State:**
- Layout has submenu variables defined but doesn't render them
- Individual view components render their own submenus
- Comment says: "Submenu is rendered by individual view components"

**Files:**
- `apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx`
- `apps/admin/app/[slug]/playbooks/[playbookSlug]/proposals/views/ProposalsListView.tsx:83-93`
- All other view components in playbook routes

**Problems:**
- Duplicated submenu rendering code
- Inconsistent submenu state
- Hard to ensure submenu appears on all pages

**Recommendation:**
1. **Decision Required**: Should layout or views render submenu?
2. If layout: Move all submenu rendering to layout, remove from views
3. If views: Remove submenu logic from layout entirely
4. Document the pattern clearly
5. Create shared submenu component if needed

**Priority:** Medium (functional but confusing)

### Business Roles Dialog Simplification

**Issue:** Scope and Category fields hidden but still in codebase

**Files:**
- `apps/admin/src/features/business-roles/ui/CreateBusinessRoleDialog/CreateBusinessRoleDialog.tsx:158-159`
- `apps/admin/src/features/business-roles/ui/EditBusinessRoleDialog/EditBusinessRoleDialog.tsx`

**Current State:**
- Fields commented out with "Hidden, defaults to 'account'"
- Form logic still handles these fields
- Backend still expects/validates these fields

**Recommendation:**
1. If permanently hidden: Remove from forms and backend validation
2. If temporarily hidden: Add feature flag to show/hide
3. Update API contracts to make fields optional
4. Remove unused form state

**Priority:** Low (functional, cleanup only)

---

## Code Quality

### Unused Imports

**Issue:** Multiple files have unused imports from refactoring

**Example:**
- `apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx` imports many components but doesn't use them

**Recommendation:**
1. Run ESLint with unused-vars rule
2. Remove all unused imports
3. Add pre-commit hook to prevent future unused imports

**Priority:** Low (cosmetic)

### Component File Size

**Issue:** Some view components are very large (500+ lines)

**Large Files:**
- `apps/admin/app/[slug]/playbooks/views/PlaybooksIQView.tsx` (600+ lines)
- `apps/admin/app/[slug]/workspaces/views/WorkspacesListView.tsx` (500+ lines)
- `apps/admin/app/[slug]/users/views/UsersIQView.tsx` (700+ lines)

**Recommendation:**
1. Extract dialog components to separate files
2. Extract table column definitions to config files
3. Extract form logic to custom hooks
4. Follow pattern: View → Components → Hooks → Utils

**Priority:** Medium (maintainability)

### TypeScript Type Safety

**Issue:** Liberal use of `any` types in several locations

**Examples:**
- `useNavItems.ts:12` - `playbooks: any[]`
- Various API response handlers
- Event handlers in dialogs

**Recommendation:**
1. Audit all `any` types
2. Create proper TypeScript interfaces
3. Use generics where appropriate
4. Enable stricter TypeScript rules

**Priority:** Medium (type safety)

---

## Migration Path

### Recommended Cleanup Order

1. **High Priority (Do First)**
   - [ ] Consolidate playbook fallback logic into shared hook
   - [ ] Audit and fix all query invalidation patterns
   - [ ] Choose and migrate to single navigation system
   - [ ] Decide on workspace feature: remove or admin-only

2. **Medium Priority (Do Next)**
   - [ ] Standardize API response formats
   - [ ] Refactor large view components
   - [ ] Improve TypeScript type safety
   - [ ] Decide on submenu rendering pattern

3. **Low Priority (Nice to Have)**
   - [ ] Remove unused imports
   - [ ] Update terminology (playbooks → assistants) in backend
   - [ ] Clean up commented code
   - [ ] Add JSDoc comments

---

## Notes

- This document should be updated as cleanup tasks are completed
- Each section can be converted to GitHub issues for tracking
- Mark completed items with ✅ and date
- Add new technical debt as discovered

**Last Updated:** 2025-10-30
**Contributors:** Development Team, Claude AI Assistant
