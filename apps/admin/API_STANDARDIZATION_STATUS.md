# API Standardization Status

## Overview

This document tracks the progress of migrating API hooks to use the standardized `fetchClient` + `parseListResponse` pattern.

---

## ✅ Fully Standardized Hooks

These hooks use `fetchClient`, `parseListResponse`, and return `PaginatedListResponse<T>`:

1. **useFetchDepartments** - `src/features/shared/departments/api/useFetchDepartments.ts`
2. **useFetchCapexProposals** - `src/features/capex/proposals/api/useFetchCapexProposals.ts`
3. **useFetchProjects** - `src/features/capex/projects/api/useFetchProjects.ts`
4. **useApprovalList** - `src/features/capex/approvals/api/useApprovalsApi.ts`
5. **useWorkspaces** - `src/features/shared/workspace/hooks/useWorkspaces.ts`
6. **useFetchUsers** - `src/features/shared/users/api/use-fetch-users.ts` ✨ NEW
7. **useFetchAOPUploadHistory** - `src/features/capex/aop/api/useFetchAOPUploadHistory.ts`

---

## 🔄 Needs Standardization

### High Priority (List Hooks - Paginated)

These hooks use SDK client but should use standardized pattern:

1. **useFetchRoles** - `src/features/shared/auth/api/useFetchRoles.tsx`
   - Currently: Uses `getComplianceIQClient().roles.list()`
   - Should use: `fetchClient` + `parseListResponse<Role>`
   - Impact: 9+ files using this hook

2. **useFetchPlaybooks** - `src/features/shared/playbooks/api/useFetchPlaybooks.ts`
   - Currently: Uses `getComplianceIQClient().playbooks.list()`
   - Should use: `fetchClient` + `parseListResponse<Playbook>`
   - Impact: Multiple files across app

3. **use-fetch-workspaces** - `src/features/shared/compliance/api/use-fetch-workspaces.ts`
   - Currently: Uses `getComplianceIQClient().workspaces.list()`
   - Note: Different from `useWorkspaces` in workspace/hooks
   - Should standardize or consolidate

### Medium Priority (Single Item Hooks)

These fetch single items and should use `parseItemResponse`:

1. **use-fetch-user** - `src/features/shared/users/api/use-fetch-user.ts`
   - Currently: Uses SDK client
   - Should use: `fetchClient` + `parseItemResponse<User>`

### Low Priority (Mutation Hooks)

Mutation hooks don't deal with pagination but should still use `fetchClient`:

1. **useMutateInviteUser** - `src/features/shared/users/api/useMutateInviteUser.tsx`
2. **use-mutate-update-user** - `src/features/shared/users/api/use-mutate-update-user.ts`
3. **use-mutate-create-workspace** - `src/features/shared/compliance/api/use-mutate-create-workspace.ts`
4. **use-mutate-update-workspace** - `src/features/shared/compliance/api/use-mutate-update-workspace.ts`
5. **useMutateDeleteRole** - `src/features/shared/compliance/api/useMutateDeleteRole.ts`
6. **useMutateCreatePlaybook** - `src/features/shared/playbooks/api/useMutateCreatePlaybook.ts`
7. **useMutateDeletePlaybook** - `src/features/shared/playbooks/api/useMutateDeletePlaybook.ts`
8. **useMutateSeedPlaybooks** - `src/features/shared/playbooks/api/useMutateSeedPlaybooks.ts`
9. **useMutateUpdateRole** - `src/features/shared/auth/api/useMutateUpdateRole.tsx`
10. **useMutateCreateRole** - `src/features/shared/auth/api/useMutateCreateRole.tsx`
11. **useMutateCreateDepartment** - `src/features/shared/auth/api/useMutateCreateDepartment.tsx`
12. **useMutateUpdateDepartment** - `src/features/shared/auth/api/useMutateUpdateDepartment.tsx`
13. **useDeleteDepartment** - `src/features/shared/auth/api/useDeleteDepartment.tsx`

---

## 📊 Progress Statistics

**List Hooks (Paginated):**
- ✅ Standardized: 7 hooks
- 🔄 Needs Work: 3 hooks
- **Progress: 70%**

**Single Item Hooks:**
- ✅ Standardized: 0 hooks
- 🔄 Needs Work: 1 hook
- **Progress: 0%**

**Mutation Hooks:**
- ✅ Standardized: 0 hooks
- 🔄 Needs Work: 13 hooks
- **Progress: 0%**

**Overall Progress:**
- **Total Hooks: 24**
- **Standardized: 7 (29%)**
- **Remaining: 17 (71%)**

---

## 🎯 Next Steps

### Phase 1: Critical List Hooks (In Progress)
1. ✅ useFetchUsers - DONE
2. ⏳ useFetchRoles - NEXT
3. ⏳ useFetchPlaybooks - NEXT

### Phase 2: Consolidation
- Consolidate duplicate workspace hooks
- Document why we have multiple similar hooks

### Phase 3: Single Item Hooks
- Migrate use-fetch-user
- Create parseItemResponse examples

### Phase 4: Mutation Hooks (Future)
- Lower priority as they don't affect list/pagination patterns
- Can be done incrementally

---

## 📝 Migration Checklist

For each hook migration:

- [ ] Replace SDK client import with fetchClient
- [ ] Add parseListResponse or parseItemResponse
- [ ] Update return type to PaginatedListResponse<T> or direct type
- [ ] Use buildQueryParams for query string
- [ ] Update consuming components if data structure changes
- [ ] Test the migration
- [ ] Update this document

---

## 🔗 Related Documentation

- [API Standards](./src/shared/utils/API_STANDARDS.md)
- [fetchClient Standards](./src/shared/utils/FETCHCLIENT_STANDARDS.md)
- [api-client.ts](./src/shared/utils/api-client.ts)

---

Last Updated: 2025-11-01
