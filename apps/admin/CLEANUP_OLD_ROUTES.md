# Old Route Cleanup Plan

## Overview

This document tracks the cleanup of old account-level `/finance/capex/` routes that need to be updated to the new playbook-based routing system `/{slug}/playbooks/{playbookSlug}/`.

**Status**: 147 references found across 37 files (excluding generated types)

## Files with Old Route References

### High Priority (User-Facing Navigation)

#### 1. Quick Actions Configuration
**File**: `src/config/iq-quick-actions.ts` (4 references)
- Line 48: `href: '/finance/capex/proposals?view=create-proposal'`
- Line 77: `href: '/finance/capex/proposals'`
- Line 86: `href: '/finance/capex/approvals?view=list-approvals'`
- Line 95: `href: '/finance/capex/projects'`

**Action Required**:
- These are in `commonQuickActions` and used across multiple IQ panels
- Options:
  1. Remove hrefs and make them use `userPrompt` instead (chat-driven)
  2. Update to use playbook-aware navigation with context
  3. Mark as deprecated and create new playbook-specific quick actions

**Recommendation**: Remove hrefs for proposals/approvals/projects since these should be playbook-contextual. Keep them as chat prompts only.

#### 2. ProposalsList Navigation
**File**: `src/features/proposals/ui/ProposalsList/ProposalsList.tsx` (3 references)
- Line 63: Navigate to approvals page
- Line 87-88: Navigate to edit proposal view

**Action Required**:
- Replace with playbook-aware navigation using current playbook slug
- Use relative navigation or extract slug/playbook from current URL

#### 3. ApprovalsList Navigation
**File**: `src/features/approvals/ui/ApprovalsList/ApprovalsList.tsx` (1 reference)
- Line 251: Navigate to proposals page ("Go to Proposal" button)

**Action Required**:
- Replace with playbook-aware navigation
- Should preserve playbook context when navigating

### Medium Priority (Navigation Utilities)

#### 4. Smart Navigation Hook
**File**: `src/hooks/useSmartNavigation.ts` (17 references)
- Multiple references in navigation hierarchy mappings
- Used for breadcrumbs and back navigation

**Status**: **LEGACY - Used by Knowledge/Docs routes only**
- Not used by new playbook-based capex routes
- Used by: knowledge pages, docs pages, governance
- Can remain as-is for now (supports legacy routes)

**Action Required**: None immediately. Will be phased out when knowledge migrates to playbook system.

### Low Priority (Internal/API)

#### 5. API Hooks with Route References
Files with route strings (used for API path construction, not navigation):
- `src/features/proposals/api/useMutateSubmitProposal.ts` (1 ref)
- `src/features/proposals/api/useMutateCreateAndSubmitProposal.ts` (2 refs)
- `src/features/proposals/api/useLatestProposalSession.ts` (1 ref)
- `src/features/proposals/api/useCapexSimilar.ts` (1 ref)
- `src/features/proposals/api/useCapexMetrics.ts` (1 ref)

**Action Required**: Review each to determine if routes are used for API calls or UI navigation.

#### 6. Utility Files
- `src/utils/proposal-download-utils.ts` (1 ref)
- `src/features/capex/utils/workflow-capex.tsx` (2 refs)
- `src/features/finance/aop/ui/LinkedProposalsList.tsx` (1 ref)
- `src/features/workflow/ui/WorkflowVerticalStepsPanel.tsx` (2 refs)

**Action Required**: Audit and update if used for navigation.

### Documentation Files (No Action Required)
- `src/config/product-permissions.ts` (4 refs) - Permission keys, not navigation
- `docs/*.md` - Documentation only
- Generated types files - Auto-generated from API

## Completed Cleanup

### ✅ Phase 1: Remove Unused Components
- ✅ Deleted `AopUploadListFilter.tsx`
- ✅ Deleted `AopUploadCard.tsx`
- ✅ Deleted `ProjectListFilter.tsx`
- ✅ Deleted `ProjectListFilterDynamic.tsx`
- ✅ Removed client-side filtering from all list components

### ✅ Phase 2: Array Safety
- ✅ Applied Array.isArray() pattern to all IQ contexts
- ✅ Fixed "filter is not a function" errors across all components

## Next Steps

### Immediate (Do Next)
1. [ ] Update `iq-quick-actions.ts` - Remove hrefs from capex quick actions
2. [ ] Fix `ProposalsList.tsx` - Update navigation to be playbook-aware
3. [ ] Fix `ApprovalsList.tsx` - Update "Go to Proposal" button navigation

### Short Term
4. [ ] Audit and fix API hooks (determine if routes are for API or UI)
5. [ ] Update utility files with route references
6. [ ] Check and remove unused filter hooks (useApprovalFilters, useFilteredSearch)

### Long Term
7. [ ] Phase out `useSmartNavigation` when knowledge migrates to playbooks
8. [ ] Create playbook-specific navigation utilities
9. [ ] Document playbook navigation patterns for team

## Migration Pattern

### Old Pattern (Account-Level)
```typescript
router.push('/finance/capex/proposals?view=edit-proposal&proposalId=${id}');
```

### New Pattern (Playbook-Level)
```typescript
// Get current context
const params = useParams();
const playbookSlug = params.playbookSlug;

// Navigate with context
router.push(`/${slug}/playbooks/${playbookSlug}/proposals?view=edit-proposal&proposalId=${id}`);
```

## Notes
- Generated type files (19 refs each x 5 files = 95 refs) are auto-generated and don't need manual cleanup
- Smart navigation hook (17 refs) is legacy but still needed for knowledge/docs
- Focus on user-facing navigation first (quick actions, component navigation)

## Related Commits
- 28e0945b - Remove all filter UI and undefined variable references
- 19b4bad5 - Remove references to deleted filter variables
- 7cfd20b1 - Clean up AOP components and enhance quick actions
- 3887e49a - Apply array safety pattern to ProjectIQContext
- 964061fd - Standardize array safety pattern across all IQ contexts
- 6301121e - Remove unused ProjectListFilter components

---
Last Updated: 2025-10-31
Status: In Progress - Phase 3 (Route Migration)
