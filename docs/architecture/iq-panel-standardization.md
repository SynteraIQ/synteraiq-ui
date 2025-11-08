# IQPanel Standardization & Layout Design
**Version:** 1.0
**Date:** 2025-01-07
**Status:** Discussion Draft

## Table of Contents
1. [Current Architecture](#current-architecture)
2. [Problem Statement](#problem-statement)
3. [Design Proposals](#design-proposals)
4. [Layout Patterns from Industry](#layout-patterns-from-industry)
5. [Recommended Approach](#recommended-approach)
6. [Implementation Plan](#implementation-plan)

---

## 1. Current Architecture

### 1.1 IQPanel Component Structure

```
IQPanelWrapper (app-level)
  └── IQPanel (design-system)
        ├── IQPanelSidebar (left) - Optional
        ├── IQPanelMain
        │     ├── Back button (when chat visible)
        │     ├── Main content area
        │     │     ├── Chat Messages (when chat mode)
        │     │     └── activeView.mainComponent (default)
        │     └── Bottom section
        │           ├── Chat Quick Actions (when chat enabled)
        │           ├── Chat Input (when chat enabled)
        │           └── bottomComponent (when no chat)
        └── IQPanelSidebar (right) - Optional
```

### 1.2 Current IQPanelView Usage Pattern

**File:** `IQPanelView.tsx`

**Props:**
- `children` - Main content (tables, lists, etc.)
- `quickActions` - Quick action buttons for chat
- `sidebarTabs` - Right sidebar tabs (stats, filters, etc.)
- `leftSidebarTabs` - Left sidebar tabs (optional)
- `inputPlaceholder` - Chat input placeholder
- `showChat` - Enable/disable chat area
- `bottomComponent` - Custom bottom component (no chat)

**Current Behavior:**
- Desktop (≥1280px): Right sidebar open by default, left sidebar closed
- Mobile (<1280px): Both sidebars closed
- Chat area sits at bottom with quick actions above input
- When chat active, shows messages in main area with back button

### 1.3 Current Usage Examples

**Users Page:**
```tsx
<IQPanelView
  inputPlaceholder="Search users..."
  quickActions={quickActions}
>
  <Alert>Info message</Alert>
  <LinearTable ... />
</IQPanelView>
```

**Projects Page (CapEx):**
```tsx
<IQPanelView
  inputPlaceholder="Ask about projects..."
  quickActions={quickActions}
  leftSidebarTabs={filterTabs}
  sidebarTabs={statsTabs}
>
  <ProjectList ... />
</IQPanelView>
```

---

## 2. Problem Statement

### 2.1 Inconsistencies Across Pages

**Issue 1: Page Headers**
- ✅ Some pages: Prominent info alert ("Manage users, assign roles...")
- ❌ Other pages: No context/description
- **Impact:** Inconsistent user orientation

**Issue 2: Search & Filters**
- ✅ Some pages: Dedicated search in table component
- ❌ Other pages: No search capability
- ✅ Some pages: Filter sidebar
- ❌ Other pages: No filters
- **Impact:** Inconsistent interaction patterns

**Issue 3: Toolbar/Actions**
- ✅ Some pages: Quick actions in chat area (bottom)
- ❌ Other pages: Actions in table header
- ❌ Some pages: Actions in sidebar
- **Impact:** Users hunt for actions in different locations

**Issue 4: Chat Integration**
- ✅ Chat lives at bottom of main area
- ❌ Takes over entire main area when active
- ❌ Conflicts with table scroll area
- **Impact:** Layout shifts, poor UX

### 2.2 Specific Questions to Address

1. **Where does prominent page description go?**
   - Inside IQPanelView children?
   - New dedicated header section?
   - Part of page layout outside IQPanel?

2. **Where do search and filters go?**
   - Inside table component?
   - Dedicated toolbar section?
   - Left sidebar?
   - Top of main content?

3. **How does chat area integrate?**
   - Current: Bottom of main area (pb-32 hack for clearance)
   - Alternative: Dedicated chat sidebar?
   - Alternative: Modal/overlay?
   - Alternative: Split view?

4. **What about flexible layouts?**
   - Left sidebar for filters vs navigation
   - Right sidebar for stats vs chat
   - Different pages have different needs

---

## 3. Design Proposals

### Proposal A: Standardized Page Header Component

**Concept:** Create reusable PageHeader component for consistent top section

```tsx
<IQPanelView>
  <IQPageHeader
    title="Users"
    description="Manage users, assign roles, and control access"
    icon={<Users />}
    primaryAction={<Button>Add User</Button>}
    secondaryActions={[...]}
  />

  <IQToolbar
    searchPlaceholder="Search users..."
    filters={[...]}
    actions={[...]}
  />

  <LinearTable ... />
</IQPanelView>
```

**Pros:**
- ✅ Consistent page headers across all pages
- ✅ Clear separation of concerns
- ✅ Reusable, composable

**Cons:**
- ❌ Adds more boilerplate to each page
- ❌ Doesn't solve chat/table overlap
- ❌ Still need to decide chat placement

---

### Proposal B: Enhanced IQPanelView with Toolbar Section

**Concept:** Add dedicated toolbar/header section to IQPanelView

```tsx
<IQPanelView
  pageHeader={{
    title: "Users",
    description: "Manage users...",
    icon: <Users />
  }}
  toolbar={{
    search: { placeholder: "Search...", onSearch: ... },
    filters: [...],
    actions: [...]
  }}
  quickActions={quickActions}
  sidebarTabs={sidebarTabs}
>
  <LinearTable ... />
</IQPanelView>
```

**Layout:**
```
┌─────────────────────────────────────────┐
│ Page Header (title, description, icon)  │
├─────────────────────────────────────────┤
│ Toolbar (search, filters, actions)      │
├─────────────────────────────────────────┤
│                                         │
│ Main Content (table, list, etc.)       │
│                                         │
├─────────────────────────────────────────┤
│ Chat Area (quick actions + input)       │
└─────────────────────────────────────────┘
```

**Pros:**
- ✅ Single component, less boilerplate
- ✅ Standardized sections
- ✅ Toolbar clearly separate from content

**Cons:**
- ❌ Still doesn't fully solve chat overlap
- ❌ Less flexible for custom layouts
- ❌ Props object gets large

---

### Proposal C: Complete Layout System

**Concept:** Comprehensive layout with all sections defined

```tsx
<IQPanelView
  layout={{
    header: { ... },
    toolbar: { ... },
    leftSidebar: { type: 'filters', tabs: [...] },
    rightSidebar: { type: 'stats', tabs: [...] },
    chat: { position: 'bottom' | 'sidebar' | 'modal' },
  }}
>
  <LinearTable ... />
</IQPanelView>
```

**Chat Position Options:**

**Option C1: Bottom (Current)**
```
┌─────────────────────────┐
│ Main Content            │
│ (needs pb-32 clearance) │
│                         │
├─────────────────────────┤
│ Chat Quick Actions      │
│ Chat Input              │
└─────────────────────────┘
```

**Option C2: Right Sidebar Dual Mode**
```
┌──────────────┬──────────┐
│              │ [Stats]  │
│ Main Content │ [Chat]   │
│              │          │
│              │ Messages │
│              │ Input    │
└──────────────┴──────────┘
```

**Option C3: Expandable Chat Panel**
```
┌──────────────────────────┐
│ Main Content             │
│                          │
│ [Chat collapsed button]  │
└──────────────────────────┘

// Click to expand:
┌──────────┬───────────────┐
│ Content  │ Chat Messages │
│ (50%)    │ Chat Input    │
└──────────┴───────────────┘
```

**Pros:**
- ✅ Maximum flexibility
- ✅ Solves all layout concerns
- ✅ Chat doesn't overlap content

**Cons:**
- ❌ Complex API
- ❌ Potentially over-engineered
- ❌ Learning curve for developers

---

### Proposal D: Keep Current, Add Optional Sections

**Concept:** Minimal changes, add optional sections to IQPanelView

```tsx
<IQPanelView
  pageInfo="Manage users, assign roles..." // Optional
  toolbar={toolbarConfig} // Optional
  quickActions={quickActions}
  sidebarTabs={sidebarTabs}
>
  <LinearTable ... />
</IQPanelView>
```

**Pros:**
- ✅ Backward compatible
- ✅ Minimal refactoring
- ✅ Easy to adopt incrementally

**Cons:**
- ❌ Doesn't fully standardize
- ❌ Still have inconsistencies
- ❌ Chat overlap remains

---

## 4. Layout Patterns from Industry

### 4.1 Linear (linear.app)

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [Search] [View] [Filter] [Group]    [+ New]     │ ← Toolbar
├──────────┬──────────────────────────┬───────────┤
│ Filters  │                          │ Details   │
│          │  Issue List/Table        │ Panel     │
│ □ Status │                          │           │
│ □ Label  │                          │ Selected  │
│ □ Team   │                          │ Item Info │
└──────────┴──────────────────────────┴───────────┘
```

**Key Features:**
- Clean single-row toolbar with all actions
- Left sidebar for filters (collapsible)
- Right panel for item details
- No bottom chat area (uses cmd+k for AI)

### 4.2 Notion (notion.so)

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ Page Title                                      │
│ Description text...                             │
├──────────┬──────────────────────────────────────┤
│ Sidebar  │  [Search] [Filter] [Sort] [+ New]    │
│          ├──────────────────────────────────────┤
│ Pages    │                                      │
│ Database │  Database Table View                 │
│ Settings │                                      │
└──────────┴──────────────────────────────────────┘
```

**Key Features:**
- Prominent page title and description
- Toolbar embedded in content area
- Left sidebar for navigation
- AI assistant in separate modal (not integrated in layout)

### 4.3 Perplexity (perplexity.ai)

**Layout:**
```
┌──────────┬──────────────────────────┬───────────┐
│ History  │                          │ Sources   │
│          │  Chat Messages           │           │
│ Recent   │                          │ Related   │
│ Threads  │  [Suggestions chips]     │           │
│          │  [Input box]             │           │
└──────────┴──────────────────────────┴───────────┘
```

**Key Features:**
- Left sidebar for thread history
- Center for chat conversation
- Right sidebar for sources/context
- Suggestions above input
- No separate table view (chat-first)

### 4.4 Airtable (airtable.com)

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [Search] [Filter] [Group] [Sort]    [+ Record]  │
├──────────────────────────────────────┬──────────┤
│                                      │          │
│  Grid/Table View                     │ Record   │
│                                      │ Detail   │
│                                      │ Panel    │
└──────────────────────────────────────┴──────────┘
```

**Key Features:**
- Toolbar spans full width
- Table as primary content
- Right panel for record details
- AI features in separate interface

---

## 5. Recommended Approach

### 5.1 Hybrid Solution: Enhance Current IQPanel

**Recommendation:** Combination of Proposals B + D with chat refinement

**Why this works:**
1. ✅ Leverages existing IQPanel everywhere
2. ✅ Backward compatible (optional features)
3. ✅ Solves major pain points incrementally
4. ✅ Familiar to developers already using IQPanel

### 5.2 Proposed New Structure

```tsx
<IQPanelView
  // NEW: Optional page info section
  pageInfo={{
    description: "Manage users, assign roles, and control access",
    icon?: <Users />,
    variant?: "info" | "warning" | "default"
  }}

  // NEW: Optional toolbar section
  toolbar={{
    search?: {
      placeholder: "Search users...",
      value: searchQuery,
      onChange: setSearchQuery
    },
    filters?: FilterComponent,
    actions?: ActionComponent
  }}

  // EXISTING: Chat quick actions
  quickActions={quickActions}

  // EXISTING: Sidebar configuration
  sidebarTabs={sidebarTabs}
  leftSidebarTabs={leftSidebarTabs}

  // ENHANCED: Chat configuration
  chat={{
    enabled: true,
    placeholder: "Ask about users...",
    position: "bottom", // or "sidebar-right" in future
    clearance: 32 // bottom padding for content
  }}
>
  {/* Main content - table, list, etc. */}
  <LinearTable ... />
</IQPanelView>
```

### 5.3 Visual Layout

```
┌────────────────────────────────────────────────────────┐
│ [i] Manage users, assign roles, and control access     │ ← pageInfo
├────────────────────────────────────────────────────────┤
│ [Search...] [Filters ▼] [Actions ▼]     [+ Add User]  │ ← toolbar
├──────────┬────────────────────────────────┬────────────┤
│ Left     │                                │ Right      │
│ Sidebar  │  Main Content Area             │ Sidebar    │
│          │  (table with pb-32 clearance)  │            │
│ Filters  │                                │ Stats      │
│ Context  │                                │ Details    │
│          │                                │            │
│          ├────────────────────────────────┤            │
│          │ [Quick Action Chips]           │            │
│          │ [Chat Input Box]               │            │
└──────────┴────────────────────────────────┴────────────┘
```

### 5.4 Chat Integration Options

**Phase 1 (Immediate):**
- Keep chat at bottom
- Add proper clearance via `pb-32` or calculated space
- Improve visual separation

**Phase 2 (Future):**
- Option to move chat to right sidebar
- Toggle between stats/chat in right sidebar
- Expandable chat panel

---

## 6. Implementation Plan

### 6.1 Phase 1: Add Optional Sections (Backward Compatible)

**Week 1:**
- [ ] Add `pageInfo` prop to IQPanelView
- [ ] Add `toolbar` prop to IQPanelView
- [ ] Update IQPanelMain to render new sections
- [ ] Keep all existing behavior intact

**Week 2:**
- [ ] Create reusable PageInfo component
- [ ] Create reusable Toolbar component
- [ ] Add Linear/Perplexity styling
- [ ] Document new props

### 6.2 Phase 2: Migrate Existing Pages

**Users Page:**
```tsx
<IQPanelView
  pageInfo={{
    description: "Manage users, assign roles, and control access",
    variant: "info"
  }}
  toolbar={{
    search: { placeholder: "Search users...", ... },
    actions: <AddUserButton />
  }}
  sidebarTabs={statsTab}
>
  <LinearTable ... />
</IQPanelView>
```

**Projects Page:**
```tsx
<IQPanelView
  pageInfo={{
    description: "Track and manage capital expenditure projects",
    variant: "info"
  }}
  toolbar={{
    search: { ... },
    filters: <ProjectFilters />,
    actions: <ProjectActions />
  }}
  leftSidebarTabs={filterTabs}
  sidebarTabs={statsTabs}
>
  <ProjectList />
</IQPanelView>
```

### 6.3 Phase 3: Chat Enhancement

- [ ] Add chat position configuration
- [ ] Implement sidebar chat mode
- [ ] Add expandable chat panel
- [ ] Improve chat/content separation

---

## 7. Open Questions for Discussion

### Q1: Page Info Section
- **A)** Simple text description with optional icon?
- **B)** Full alert component with variants (info, warning)?
- **C)** Custom component slot for maximum flexibility?

### Q2: Toolbar Layout
- **A)** Single row with all controls?
- **B)** Two rows (search top, filters/actions bottom)?
- **C)** Responsive (stack on mobile)?

### Q3: Chat Position (Long-term)
- **A)** Keep at bottom always?
- **B)** Allow configuration (bottom vs sidebar)?
- **C)** Auto-switch based on screen size?

### Q4: Search Implementation
- **A)** Built into toolbar (IQPanel responsibility)?
- **B)** Keep in table component (LinearTable responsibility)?
- **C)** Both options depending on use case?

### Q5: Filter Location
- **A)** Left sidebar tabs?
- **B)** Toolbar dropdowns?
- **C)** Both options available?

---

## 8. Next Steps

**Before Implementation:**
1. Review this document
2. Answer open questions (Q1-Q5)
3. Get alignment on recommended approach
4. Sketch final layout visuals
5. Review API design

**For Implementation:**
1. Start with Phase 1 (optional sections)
2. Test with one page (Users)
3. Iterate based on feedback
4. Roll out to other pages
5. Add chat enhancements in Phase 3

---

## Appendix: Current File Locations

- IQPanel: `/packages/design-system/components/iq/iq-panel/IQPanel.tsx`
- IQPanelView: `/packages/design-system/components/iq/iq-panel/components/IQPanelView.tsx`
- IQPanelMain: `/packages/design-system/components/iq/iq-panel/components/IQPanelMain.tsx`
- IQPanelSidebar: `/packages/design-system/components/iq/iq-panel/components/IQPanelSidebar.tsx`
- Users Page: `/apps/admin/app/[slug]/(governance)/users/views/UsersIQView.tsx`
