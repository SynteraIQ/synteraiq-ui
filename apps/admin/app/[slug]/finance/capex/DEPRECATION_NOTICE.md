# CapEx Account-Level Routes - Deprecation Notice

## Status: DEPRECATED (Phase 1 Cleanup Complete)

The routes under `/[slug]/finance/capex/` are being phased out in favor of playbook-level routes at `/[slug]/playbooks/[playbookSlug]/`.

---

## Phase 1 Cleanup (COMPLETED)

### Deleted Routes
- ✅ `left-sidebar-example/` - Example code, no longer needed
- ✅ `iowbs/` - Old IO/WBS route, no longer maintained
- ✅ `upload/` - Redundant with AOP upload functionality

---

## Phase 2 Migration (PENDING)

### Duplicate Routes (to be removed)
These routes are **exact duplicates** of playbook-level functionality:

| Account-Level Route | Playbook-Level Route | Status |
|---------------------|---------------------|--------|
| `/finance/capex/aop/` | `/playbooks/capex/aop/` | ✅ Playbook version active |
| `/finance/capex/approvals/` | `/playbooks/capex/approvals/` | ✅ Playbook version active |
| `/finance/capex/projects/` | `/playbooks/capex/projects/` | ✅ Playbook version active |
| `/finance/capex/proposals/` | `/playbooks/capex/proposals/` | ✅ Playbook version active |
| `/finance/capex/cross-utilization/` | `/playbooks/capex/cross-utilization/` | ✅ Playbook version active |

**Action Required:** Remove these duplicate directories once migration is complete.

### Unique Routes (to be migrated)
These routes have unique functionality that needs to be moved to playbook level:

| Route | Purpose | Migration Status |
|-------|---------|------------------|
| `/finance/capex/page.tsx` | Landing page with insights/metrics | 📋 Plan migration |
| `/finance/capex/analytics/` | Deep analytics with AI chat | 📋 Plan migration |
| `/finance/capex/ask/` | AI chat interface | 📋 Plan migration |
| `/finance/capex/runs/` | Workflow execution history | 📋 Plan migration |
| `/finance/capex/workflow/` | Workflow builder/viewer | 📋 Plan migration |
| `/finance/capex/components/` | Shared components | 📋 Evaluate reuse |

---

## Migration Plan

### Step 1: Create Playbook-Level Routes
```bash
apps/admin/app/[slug]/playbooks/[playbookSlug]/
├── analytics/      # Move from account level
├── ask/           # Move from account level
├── runs/          # Move from account level
├── workflow/      # Move from account level
└── page.tsx       # Create new landing page
```

### Step 2: Update References
Update hardcoded references in:
- `src/config/iq-quick-actions.ts` (lines 48, 77, 86, 95, 211)
- `src/config/playbook-navigation-v2.ts` (ensure using relative routes)
- Any other files with `/finance/capex/` URLs

### Step 3: Add Redirects
Create redirects from old URLs to new playbook URLs for backward compatibility.

### Step 4: Remove Account-Level Routes
Once migration is verified:
```bash
rm -rf apps/admin/app/[slug]/finance/capex/
```

---

## Benefits of Migration

1. **Single Source of Truth** - All CapEx functionality under playbook context
2. **Multi-Playbook Support** - Easy to add more playbook types
3. **Consistent URLs** - `/playbooks/{slug}/{feature}` pattern
4. **Better Organization** - Clear separation of concerns
5. **Easier Maintenance** - No duplicate code to keep in sync

---

## Notes

- The playbook-level routes use **relative navigation** (e.g., `/aop` not `/finance/capex/aop`)
- The `PlaybookSubNavWithDropdown` component handles the playbook context automatically
- All API calls should use the playbook_id from URL params for filtering

---

**Last Updated:** 2025-10-31
**Status:** Phase 1 Complete, Phase 2 Pending
