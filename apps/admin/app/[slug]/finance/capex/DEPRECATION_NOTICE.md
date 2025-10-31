# CapEx Account-Level Routes - Deprecation Notice

## Status: DEPRECATED (Phase 1 & 2A Complete)

The routes under `/[slug]/finance/capex/` are being phased out in favor of playbook-level routes at `/[slug]/playbooks/[playbookSlug]/`.

---

## Phase 1 Cleanup (✅ COMPLETED)

### Deleted Routes
- ✅ `left-sidebar-example/` - Example code, no longer needed
- ✅ `iowbs/` - Old IO/WBS route, no longer maintained
- ✅ `upload/` - Redundant with AOP upload functionality

**Impact:** Removed 8 files, ~1,678 lines of code

---

## Phase 2A: Remove Duplicates (✅ COMPLETED)

### Deleted Duplicate Routes
These routes were **exact duplicates** of playbook-level functionality and have been removed:

- ✅ `aop/` → Use `/playbooks/capex/aop/`
- ✅ `approvals/` → Use `/playbooks/capex/approvals/`
- ✅ `projects/` → Use `/playbooks/capex/projects/`
- ✅ `proposals/` → Use `/playbooks/capex/proposals/`
- ✅ `cross-utilization/` → Use `/playbooks/capex/cross-utilization/`

**Impact:** Removed 29 files, ~5,000+ lines of duplicate code

---

## Phase 2B: Migrate Unique Features (PENDING)

## Remaining Routes

These routes have unique functionality that need to be moved to playbook level:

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

## Summary

### Completed
- ✅ Phase 1: Removed example code and unused routes (8 files, ~1,678 lines)
- ✅ Phase 2A: Removed duplicate routes (29 files, ~5,000+ lines)

### Total Impact
- **37 files deleted**
- **~6,678 lines of code removed**
- **Zero functionality loss** - All features available at playbook level

### Remaining Work (Phase 2B)
- 6 unique routes to migrate (analytics, ask, runs, workflow, landing page, components)
- Update hardcoded URLs in config files
- Add redirects for backward compatibility

---

**Last Updated:** 2025-10-31
**Status:** Phase 1 & 2A Complete, Phase 2B Pending
