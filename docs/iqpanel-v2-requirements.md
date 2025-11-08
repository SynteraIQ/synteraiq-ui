# IQPanel V2 Requirements

## Current Problems

### 1. Width/Layout Issues
**Problem:** Content area has no width constraints
- Main content expands infinitely wide
- Pushes sidebars off-screen on laptop screens
- Each page has to manually add `max-w-*` wrappers
- Inconsistent across different pages
- Not properly responsive

**Current workarounds:**
- AOP: Added `max-w-3xl` wrapper
- Proposals: No wrapper (has same issue)
- Projects: No wrapper (has same issue)
- Approvals: No wrapper (has same issue)

### 2. Sidebar Positioning
**Problem:** Sidebars not properly sticky/fixed
- Should stay visible when scrolling
- Currently depend on content width
- No proper positioning strategy

### 3. Responsive Behavior
**Problem:** Not mobile-first responsive
- Breakpoints not well-defined
- Sidebar behavior unclear on different screens
- Quick actions chip overflow issues

## IQPanel V2 Design Requirements

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│ [Playbook SubNav - Full Width]                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ [Left Sidebar]  │  [Main Content]      │  [Right Sidebar]   │
│ (sticky)        │  (max-width)         │  (sticky)          │
│                 │                      │                    │
│                 │  ┌────────────────┐  │                    │
│                 │  │ Content Area   │  │                    │
│                 │  │ (constrained)  │  │                    │
│                 │  └────────────────┘  │                    │
│                 │                      │                    │
│                 │  [Quick Actions]     │                    │
│                 │  [Chat Input]        │                    │
│                 │                      │                    │
└─────────────────────────────────────────────────────────────┘
```

### Core Fixes Needed

#### 1. Content Width Management
- **IQPanelMain should handle max-width internally**
- Default: `max-w-5xl` or configurable
- Centered layout: `mx-auto` for main content
- Pages shouldn't need to add their own wrappers

#### 2. Proper Flexbox Layout
```tsx
<div className="flex h-full">
  {/* Left Sidebar - Fixed width when open */}
  <aside className="w-64 flex-shrink-0 sticky top-0">
    ...
  </aside>

  {/* Main Content - Flex-grow with max-width */}
  <main className="flex-1 min-w-0 flex flex-col">
    <div className="mx-auto w-full max-w-5xl px-4">
      {children}
    </div>
  </main>

  {/* Right Sidebar - Fixed width when open */}
  <aside className="w-80 flex-shrink-0 sticky top-0">
    ...
  </aside>
</div>
```

#### 3. Sticky Sidebars
- Use `position: sticky` with `top: 0`
- Fixed width when open (w-64 left, w-80 right)
- Collapse to icons/hidden on mobile
- Smooth transitions

#### 4. Responsive Breakpoints
```
Mobile (< 768px):
- Hide both sidebars by default
- Full-width content
- Toggle buttons for sidebars (overlay)

Tablet (768px - 1280px):
- Show right sidebar only
- Content adjusts (max-w-3xl)
- Left sidebar as overlay

Laptop (1280px - 1536px):
- Show right sidebar by default
- Content max-w-4xl
- Left sidebar optional

Desktop (> 1536px):
- Both sidebars can be open
- Content max-w-5xl
- Plenty of space
```

#### 5. Quick Actions Behavior
- Should not overflow
- Horizontal scroll on mobile
- Wrap or limit on desktop
- Don't push sidebar off-screen

### Implementation Plan

#### Phase 1: Fix Core Layout (IQPanelMain)
- [ ] Add max-width constraint to main content area
- [ ] Implement proper flex layout
- [ ] Make sidebars sticky
- [ ] Remove need for per-page wrappers

#### Phase 2: Responsive Behavior
- [ ] Define breakpoints
- [ ] Mobile-first sidebar collapse
- [ ] Smooth transitions
- [ ] Touch-friendly overlay sidebars

#### Phase 3: Quick Actions
- [ ] Limit chip count
- [ ] Horizontal scroll container
- [ ] Don't affect layout width
- [ ] Better mobile UX

#### Phase 4: Migration
- [ ] Update IQPanelMain component
- [ ] Remove max-w wrappers from pages
- [ ] Test all playbook pages
- [ ] Update documentation

## Files to Update

### Core Components
1. `/packages/design-system/components/iq/iq-panel/components/IQPanelMain.tsx`
   - Add max-width management
   - Fix flex layout

2. `/packages/design-system/components/iq/iq-panel/components/IQPanelSidebar.tsx`
   - Make sticky
   - Add proper widths

3. `/packages/design-system/components/iq/iq-panel/IQPanel.tsx`
   - Update flex layout
   - Add responsive classes

### Pages to Clean Up (Remove max-w wrappers)
1. `/apps/admin/app/[slug]/playbooks/[playbookSlug]/aop/views/AopMergedView.tsx`
2. `/apps/admin/app/[slug]/playbooks/[playbookSlug]/proposals/views/ProposalsListView.tsx`
3. `/apps/admin/app/[slug]/playbooks/[playbookSlug]/projects/views/ProjectListView.tsx`
4. `/apps/admin/app/[slug]/playbooks/[playbookSlug]/approvals/views/ListApprovalView/ApprovalsListView.tsx`
5. Others...

## Success Criteria

✅ Sidebars always visible on laptop (16" MacBook)
✅ Content never pushes sidebars off-screen
✅ Responsive on all screen sizes
✅ Pages don't need custom width wrappers
✅ Consistent layout across all playbook pages
✅ Smooth transitions and interactions
✅ Quick actions don't overflow

## References

- Linear.app layout (gold standard)
- Notion sidebar behavior
- GitHub project boards
- Perplexity.ai split view
