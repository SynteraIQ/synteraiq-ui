# Navigation Reorganization - Page Review
**Date:** 2025-01-07
**Status:** Review & Cleanup

---

## New Navigation Structure

### ORGANIZATION Section
- **Users** → `/users` (renamed from "People")
- **Workspaces** → `/workspaces` (if enabled)
- **Departments** → `/departments`
- **Business Roles** → `/business-roles`

### GOVERNANCE Section
- **Platform Roles** → `/roles`
- **Audit** → `/audit`
- **Manage Assistants** → `/playbooks`

### INTEGRATIONS Section
- **Integrations** → `/integrations`

---

## Pages to Review

### 1. Users Page ✅ DONE
**Route:** `/{slug}/users`
**File:** `apps/admin/app/[slug]/(governance)/users/views/UsersIQView.tsx`

**Changes Made:**
- ✅ Removed `AccessControlSubNav` import
- ✅ Removed `<AccessControlSubNav>` component from render
- ✅ Applied Linear/Perplexity styling to sidebar stats
- ✅ Updated alert styling
- ✅ Optimized spacing throughout

**Current Status:** Clean, no submenu

---

### 2. Platform Roles Page ⚠️ NEEDS REVIEW
**Route:** `/{slug}/roles`
**File:** `apps/admin/app/[slug]/(governance)/roles/views/RolesListView.tsx`

**Current Status:** Still has `AccessControlSubNav`

**Question:** Should we remove submenu here too?

**Options:**
A) **Remove submenu** - Consistent with Users page
B) **Keep submenu** - Links Users, Platform Roles, Business Roles, Role Assignments together

**Recommendation:** **REMOVE** - Navigation sections now group these logically:
- ORGANIZATION: Users, Business Roles
- GOVERNANCE: Platform Roles

No need for cross-section submenu.

---

### 3. Business Roles Page ⚠️ NEEDS REVIEW
**Route:** `/{slug}/business-roles`
**File:** `apps/admin/app/[slug]/(governance)/business-roles/views/BusinessRolesIQView.tsx`

**Current Status:** Still has `AccessControlSubNav`

**Question:** Should we remove submenu here too?

**Recommendation:** **REMOVE** - Same reasoning as Platform Roles

---

### 4. Role Mappings Page ⚠️ NEEDS REVIEW
**Route:** `/{slug}/role-mappings`
**File:** `apps/admin/app/[slug]/(governance)/role-mappings/views/RoleMappingsIQView.tsx`

**Current Status:** Still has `AccessControlSubNav`

**Note:** This page is NOT in left navigation currently

**Question:**
- Should this page exist standalone?
- Or should it be part of Users/Roles pages?

**Recommendation:**
- **Remove submenu** for consistency
- **Keep page** as standalone (accessible via direct URL)
- Consider adding to navigation if frequently used

---

### 5. Departments Page ℹ️ CHECK
**Route:** `/{slug}/departments`
**File:** `apps/admin/app/[slug]/(governance)/departments/page.tsx`

**Question:** Does it have submenu or info alerts?

**Action:** Review for consistency

---

### 6. Workspaces Page ℹ️ CHECK
**Route:** `/{slug}/workspaces`
**File:** `apps/admin/app/[slug]/(governance)/workspaces/page.tsx`

**Question:** Does it have submenu or info alerts?

**Action:** Review for consistency

---

### 7. Audit Page ℹ️ CHECK
**Route:** `/{slug}/audit`
**File:** `apps/admin/app/[slug]/(governance)/audit/page.tsx`

**Action:** Review for consistency

---

### 8. Manage Assistants (Playbooks) Page ℹ️ CHECK
**Route:** `/{slug}/playbooks`
**File:** `apps/admin/app/[slug]/playbooks/page.tsx`

**Action:** Review for consistency

---

### 9. Integrations Page ℹ️ CHECK
**Route:** `/{slug}/integrations`
**File:** `apps/admin/app/[slug]/(integrations)/integrations/page.tsx`

**Action:** Review for consistency

---

## AccessControlSubNav - Decision Needed

The `AccessControlSubNav` component creates a horizontal submenu linking:
1. Users
2. Platform Roles
3. Business Roles
4. Role Assignments

### Current Situation
- **Users page:** ✅ Submenu removed
- **Platform Roles:** ⚠️ Still has submenu
- **Business Roles:** ⚠️ Still has submenu
- **Role Mappings:** ⚠️ Still has submenu

### Options

#### Option A: Remove from ALL pages ✅ RECOMMENDED
**Why:**
- Left navigation now provides clear structure:
  - ORGANIZATION section
  - GOVERNANCE section
- Users can navigate via left nav
- Cleaner, less visual clutter
- Consistent with Linear/Notion (no cross-section submenus)

**Changes needed:**
- Remove from Platform Roles page
- Remove from Business Roles page
- Remove from Role Mappings page

---

#### Option B: Keep on ALL pages
**Why:**
- Quick navigation between related pages
- Users might expect it

**Against:**
- Inconsistent with Users page (already removed)
- Duplicates left navigation
- Takes vertical space

**Changes needed:**
- Add back to Users page
- Keep on all other pages

---

#### Option C: Hybrid - Keep only on Role pages
**Why:**
- Role pages are closely related
- Users page is separate concept

**Against:**
- Inconsistent UX
- Confusing why some pages have it, others don't

---

## Styling Consistency Check

Based on Users page improvements, ALL pages should have:

### ✅ DO:
- Linear/Perplexity styling (soft borders `/20`, rounded-lg)
- Compact spacing (p-3, gap-2, space-y-2)
- Softer icon colors (opacity /40 or /60)
- Clean toolbar (if applicable)

### ❌ DON'T:
- Prominent info alerts ("Manage users, assign roles...")
- Old token system (tokens.alert.info)
- Heavy spacing (p-4, space-y-4)
- Dark borders (border-border/60)

---

## Recommended Action Plan

### Phase 1: Remove Submenus (This PR)
1. ✅ Users - Already done
2. ⏳ Platform Roles - Remove AccessControlSubNav
3. ⏳ Business Roles - Remove AccessControlSubNav
4. ⏳ Role Mappings - Remove AccessControlSubNav

### Phase 2: Styling Consistency (This PR)
1. ⏳ Review all 9 pages for:
   - Info alerts (remove if prominent)
   - Styling consistency (Linear/Perplexity)
   - Spacing optimization
   - Border softness

### Phase 3: Commit & Clean Branch
1. ⏳ Commit all navigation changes
2. ⏳ Create fresh branch for IQPanel V2

---

## Files to Review

```bash
# Pages with AccessControlSubNav (need removal)
apps/admin/app/[slug]/(governance)/roles/views/RolesListView.tsx
apps/admin/app/[slug]/(governance)/business-roles/views/BusinessRolesIQView.tsx
apps/admin/app/[slug]/(governance)/role-mappings/views/RoleMappingsIQView.tsx

# Pages to check for consistency
apps/admin/app/[slug]/(governance)/departments/page.tsx
apps/admin/app/[slug]/(governance)/workspaces/page.tsx
apps/admin/app/[slug]/(governance)/audit/page.tsx
apps/admin/app/[slug]/playbooks/page.tsx
apps/admin/app/[slug]/(integrations)/integrations/page.tsx
```

---

## Decision Required

**Question:** Should we remove `AccessControlSubNav` from all pages?

**My Recommendation:** **YES - Remove from all pages**

**Reasoning:**
1. Left navigation now provides clear structure
2. Consistent with industry standards (Linear, Notion)
3. Already removed from Users page
4. Cleaner, less clutter
5. Navigation sections group pages logically

**If you agree, I'll:**
1. Remove AccessControlSubNav from Platform Roles, Business Roles, Role Mappings
2. Review all 9 pages for styling consistency
3. Apply Linear/Perplexity improvements where needed
4. Commit everything as "Navigation reorganization & cleanup"

**What do you think?**
