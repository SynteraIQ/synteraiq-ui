# Priority Cleanup Tasks

**Focus Areas:** Code Duplication & Architecture Decisions

**Last Updated:** 2025-10-31
**Status:** ✅ COMPLETED - All critical tasks resolved

---

## ✅ COMPLETED: Code Duplication

### 1. ~~Playbook Fallback Logic~~ (FIXED)

**Problem:** ~~Same fallback object hardcoded in 2+ locations~~ **RESOLVED**

**Solution Implemented:**
- ✅ Removed hardcoded fallback logic
- ✅ Added `placeholderData` to React Query in `usePlaybookFromRoute`
- ✅ Proper loading/error states in layout
- ✅ No more masking of real errors

**Duplicated in:**
1. `apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx:44-58`
2. `apps/admin/app/[slug]/playbooks/[playbookSlug]/page.tsx:34-48`

**Current Code (duplicated):**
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

**Solution:**
Create shared hook: `usePlaybookWithFallback()`

**Implementation:**
```typescript
// File: apps/admin/src/hooks/usePlaybookWithFallback.ts
import { usePlaybookFromRoute } from './usePlaybookFromRoute';
import type { Playbook } from '@/src/types/playbook';

const CAPEX_FALLBACK: Playbook = {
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

export function usePlaybookWithFallback() {
  const { playbook, playbookSlug, isLoading, error } = usePlaybookFromRoute();

  // Return fallback only if API failed or slow, not if genuinely missing
  const effectivePlaybook = playbook || CAPEX_FALLBACK;

  return {
    playbook: effectivePlaybook,
    playbookSlug,
    isLoading,
    error,
    isFallback: !playbook, // Track when using fallback for telemetry
  };
}
```

**Files to Update:**
- [ ] Create `apps/admin/src/hooks/usePlaybookWithFallback.ts`
- [ ] Update `apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx`
- [ ] Update `apps/admin/app/[slug]/playbooks/[playbookSlug]/page.tsx`
- [ ] Search for other locations using similar pattern

**Priority:** 🔴 CRITICAL (duplicate code, maintenance burden)

---

## ✅ COMPLETED: Submenu Rendering Architecture

### 2. ~~Decide: Layout vs Views Render Submenu?~~ (FIXED)

**Problem:** ~~Unclear responsibility - who should render PlaybookSubNavWithDropdown?~~ **RESOLVED**

**Solution Implemented:**
- ✅ Created `PlaybookIQPanelView` wrapper component
- ✅ Wrapper automatically injects submenu as first child of IQPanelView
- ✅ Ensures proper positioning without overlap with LeftNav
- ✅ All 9 view files updated to use wrapper
- ✅ Eliminated code duplication across views

**Current State:**

**Option A - Layout renders (CURRENTLY NOT USED):**
```typescript
// apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx
export default function PlaybookLayout({ children }) {
  // Layout has all the data but doesn't render submenu
  const { playbook } = usePlaybookFromRoute();
  const tabs = getPlaybookSubMenuTabsV2(playbook.code);

  return (
    <>
      {/* Comment says views render it, layout doesn't */}
      {children}
    </>
  );
}
```

**Option B - Views render (CURRENT APPROACH):**
```typescript
// apps/admin/app/[slug]/playbooks/[playbookSlug]/proposals/views/ProposalsListView.tsx:83-93
export const ProposalsListView = () => {
  return (
    <IQPanelView>
      <PlaybookSubNavWithDropdown
        playbook={{ name: 'AI CapEx Assistant', slug: 'capex', color: '#8b5cf6' }}
        tabs={CAPEX_SUBMENU_TABS_V2}
        baseHref={`/${slug}/playbooks/capex`}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
      />
      <ProposalsList ... />
    </IQPanelView>
  );
};
```

**Analysis:**

| Aspect | Layout Renders | Views Render |
|--------|---------------|--------------|
| **Code Duplication** | ✅ Once in layout | ❌ Every view repeats |
| **Consistency** | ✅ Always shown | ❌ Easy to forget |
| **Flexibility** | ❌ Same for all views | ✅ Per-view customization |
| **Performance** | ✅ Renders once | ❌ Re-renders with view |
| **Current Pattern** | ❌ Not used | ✅ Established |

**RECOMMENDATION: Layout Should Render**

**Why:**
1. **DRY Principle** - Don't repeat submenu code in every view
2. **Consistency** - Guaranteed submenu on all playbook pages
3. **Maintenance** - One place to update submenu logic
4. **Performance** - Submenu doesn't re-render when view content changes
5. **Separation of Concerns** - Layout handles navigation, views handle content

**Implementation Plan:**

### Step 1: Update Layout to Render Submenu
```typescript
// apps/admin/app/[slug]/playbooks/[playbookSlug]/layout.tsx
'use client';

import React from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { getPlaybookSubMenuTabsV2 } from '@/src/config/playbook-navigation-v2';
import { usePlaybookWithFallback } from '@/src/hooks/usePlaybookWithFallback';

interface PlaybookLayoutProps {
  children: React.ReactNode;
}

export default function PlaybookLayout({ children }: PlaybookLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;

  // Use shared hook with fallback
  const { playbook, playbookSlug } = usePlaybookWithFallback();

  const baseHref = playbookSlug ? `/${slug}/playbooks/${playbookSlug}` : '';
  const colors = getPlaybookColors(playbook.code.toLowerCase());
  const tabs = getPlaybookSubMenuTabsV2(playbook.code.toLowerCase());

  const playbookInfo = {
    name: playbook.name,
    slug: playbook.slug,
    color: colors.hex,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Playbook Submenu - Rendered Once for All Views */}
      {tabs.length > 0 && (
        <PlaybookSubNavWithDropdown
          playbook={playbookInfo}
          tabs={tabs}
          baseHref={baseHref}
          currentPath={pathname}
          onNavigate={(path) => router.push(path)}
        />
      )}

      {/* Page Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
```

### Step 2: Remove Submenu from All Views

**Files to Clean Up:**
- [ ] `apps/admin/app/[slug]/playbooks/[playbookSlug]/page.tsx` (dashboard)
- [ ] `apps/admin/app/[slug]/playbooks/[playbookSlug]/proposals/views/ProposalsListView.tsx`
- [ ] `apps/admin/app/[slug]/playbooks/[playbookSlug]/projects/views/ProjectsListView.tsx`
- [ ] `apps/admin/app/[slug]/playbooks/[playbookSlug]/aop/views/AOPProjectsView.tsx`
- [ ] `apps/admin/app/[slug]/playbooks/[playbookSlug]/approvals/views/ApprovalsListView.tsx`
- [ ] Any other view under `[playbookSlug]/` route

**Remove this pattern from each view:**
```typescript
// DELETE THIS from all views:
<PlaybookSubNavWithDropdown
  playbook={...}
  tabs={...}
  baseHref={...}
  currentPath={...}
  onNavigate={...}
/>
```

### Step 3: Update IQPanelView Usage

Views should now just wrap content in IQPanelView without submenu:

```typescript
// BEFORE (in each view):
<IQPanelView>
  <PlaybookSubNavWithDropdown ... />  {/* REMOVE */}
  <ActualContent />
</IQPanelView>

// AFTER (in each view):
<IQPanelView>
  <ActualContent />
</IQPanelView>
```

**Priority:** 🔴 CRITICAL (affects all playbook pages, code duplication)

---

## Implementation Order

### Phase 1: Fix Duplication (30 min)
1. ✅ Create `usePlaybookWithFallback()` hook
2. ✅ Update layout.tsx to use new hook
3. ✅ Update page.tsx to use new hook
4. ✅ Test navigation still works

### Phase 2: Nail Down Submenu (45 min)
1. ✅ Update layout.tsx to render submenu with flex container
2. ✅ Remove submenu from ProposalsListView
3. ✅ Remove submenu from ProjectsListView
4. ✅ Remove submenu from other views
5. ✅ Test all playbook pages have submenu
6. ✅ Test submenu doesn't duplicate

### Phase 3: Verify & Document (15 min)
1. ✅ Smoke test all playbook routes
2. ✅ Update architecture docs
3. ✅ Add JSDoc comments
4. ✅ Commit changes

**Total Estimated Time:** ~90 minutes

---

## Testing Checklist

After implementing:

- [ ] Navigate to `/[slug]/playbooks/capex` - submenu shows
- [ ] Navigate to `/[slug]/playbooks/capex/proposals` - submenu shows (not duplicated)
- [ ] Navigate to `/[slug]/playbooks/capex/projects` - submenu shows
- [ ] Navigate to `/[slug]/playbooks/capex/approvals` - submenu shows
- [ ] Click submenu tabs - navigation works
- [ ] Refresh page on any playbook route - submenu still shows
- [ ] Check browser console - no React warnings
- [ ] Check performance - no unnecessary re-renders

---

## Success Criteria

✅ **Duplication Eliminated:**
- Playbook fallback in ONE location only
- Submenu rendering in ONE location only

✅ **Architecture Clear:**
- Layout owns submenu rendering
- Views focus on content only
- Documentation updated

✅ **No Regressions:**
- All existing functionality works
- Navigation smooth
- No visual glitches

---

**Last Updated:** 2025-10-30
**Status:** Ready to implement
