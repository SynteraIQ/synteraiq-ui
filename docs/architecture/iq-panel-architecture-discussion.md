# IQPanel Architecture Discussion
**Date:** 2025-01-07
**Status:** Open Discussion

---

## Current IQPanel - Limitations Analysis

### Current Architecture Recap

```tsx
// Current usage pattern
<IQPanelView
  quickActions={[...]}           // For chat
  sidebarTabs={[...]}            // Right sidebar
  leftSidebarTabs={[...]}        // Left sidebar
  inputPlaceholder="..."         // Chat input
  showChat={true}                // Enable chat
  bottomComponent={<.../>}       // Alternative to chat
>
  {/* Everything goes here as children */}
  <Alert>Info message</Alert>
  <LinearTable ... />
</IQPanelView>
```

### What's Good ✅

1. **Already used everywhere** - 15+ pages
2. **Flexible sidebars** - Left and right support
3. **Chat integration** - Built-in AI chat at bottom
4. **Context-based** - State management via IqPanelProvider
5. **Responsive** - Auto-collapses sidebars on mobile

### What's Limited ❌

1. **No dedicated toolbar section** - Search/filters/actions mixed with content
2. **Chat overlaps content** - Needs `pb-32` hack for clearance
3. **No header section** - Can't standardize page titles/descriptions
4. **Children is unstructured** - Everything dumped as children
5. **No selection mode** - No built-in selected rows toolbar
6. **No layout variants** - One size fits all

---

## Remaining Questions to Discuss

### Q3: Chat Position (Long-term)

**Where should chat live?**

#### Option A: Keep at Bottom (Current)
```
┌──────────────────────────┐
│                          │
│  Main Content            │
│  (needs pb-32)           │
│                          │
├──────────────────────────┤
│ [Quick Actions]          │
│ [Chat Input]             │
└──────────────────────────┘
```

**Pros:**
- ✅ Current pattern, no migration
- ✅ Always visible
- ✅ Familiar position

**Cons:**
- ❌ Takes vertical space from content
- ❌ Requires padding hack
- ❌ Conflicts with long tables
- ❌ Messages cover content when active

---

#### Option B: Configurable (Bottom vs Sidebar)
```
// Bottom mode (default)
<IQPanelView chat={{ position: 'bottom' }}>

// Sidebar mode
<IQPanelView chat={{ position: 'sidebar-right' }}>
```

**Bottom Mode:**
```
┌──────────────────────┬────────┐
│ Main Content         │ Stats  │
│                      │        │
├──────────────────────┴────────┤
│ Chat Area                     │
└───────────────────────────────┘
```

**Sidebar Mode:**
```
┌──────────────────────┬────────┐
│ Main Content         │ [Stats]│
│                      │ [Chat] │
│                      │        │
│                      │ Input  │
└──────────────────────┴────────┘
```

**Pros:**
- ✅ Flexibility per page needs
- ✅ No content overlap
- ✅ Better for different layouts

**Cons:**
- ❌ More complex implementation
- ❌ Inconsistent UX across pages
- ❌ Need to decide per page

---

#### Option C: Auto-Switch Based on Screen
```
// Desktop (≥1280px): Sidebar
// Tablet/Mobile (<1280px): Bottom
```

**Pros:**
- ✅ Best of both worlds
- ✅ No developer decision needed
- ✅ Responsive automatically

**Cons:**
- ❌ Users experience different layouts
- ❌ Complex state management
- ❌ Testing overhead

---

#### Option D: Separate Chat Panel (Modal/Drawer)
```
[Main Content - No Chat]    [💬 Chat button]

// Click opens:
┌──────────────────┐ ┌──────────┐
│ Main Content     │ │ Chat     │
│                  │ │ Messages │
│                  │ │ Input    │
└──────────────────┘ └──────────┘
```

**Pros:**
- ✅ No layout impact
- ✅ Clean separation
- ✅ Similar to Linear's Cmd+K

**Cons:**
- ❌ Chat not always visible
- ❌ Extra interaction to open
- ❌ Loses context awareness

---

### Q4: Search Implementation

**Who should own search?**

#### Option A: IQPanel Toolbar
```tsx
<IQPanelView
  toolbar={{
    search: {
      placeholder: "Search...",
      value: searchQuery,
      onChange: setSearchQuery
    }
  }}
>
  <LinearTable data={filteredData} />
</IQPanelView>
```

**Pros:**
- ✅ Consistent location across pages
- ✅ Standardized UI
- ✅ Clear separation from table

**Cons:**
- ❌ IQPanel doesn't know table data
- ❌ Parent must handle filtering
- ❌ Duplication if table has search

---

#### Option B: Table Component
```tsx
<IQPanelView>
  <LinearTable
    data={users}
    searchable
    searchFields={['name', 'email']}
  />
</IQPanelView>
```

**Pros:**
- ✅ Table knows its data
- ✅ Self-contained logic
- ✅ Works out of the box

**Cons:**
- ❌ Inconsistent position per table
- ❌ Visual hierarchy unclear
- ❌ Doesn't match toolbar pattern

---

#### Option C: Both (Flexible)
```tsx
// Option 1: Toolbar search (manual filtering)
<IQPanelView toolbar={{ search: {...} }}>
  <LinearTable data={filteredData} />
</IQPanelView>

// Option 2: Table search (automatic)
<IQPanelView>
  <LinearTable data={allData} searchable />
</IQPanelView>
```

**Pros:**
- ✅ Use what makes sense per page
- ✅ Maximum flexibility

**Cons:**
- ❌ Inconsistent across app
- ❌ Developers must choose
- ❌ More maintenance

---

### Q5: Filter Location

**Where should filters go?**

#### Option A: Left Sidebar Tabs
```
┌──────────┬────────────────┬────────┐
│ Filters  │                │        │
│          │  Main Content  │ Stats  │
│ □ Status │                │        │
│ □ Role   │                │        │
│ □ Dept   │                │        │
└──────────┴────────────────┴────────┘
```

**Pros:**
- ✅ Lots of space for complex filters
- ✅ Doesn't take vertical space
- ✅ Collapsible on mobile
- ✅ Similar to Linear

**Cons:**
- ❌ Takes horizontal space
- ❌ Less discoverable (hidden)
- ❌ Extra click to open

---

#### Option B: Toolbar Dropdowns
```
┌─────────────────────────────────────────┐
│ [Search] [Status ▼] [Role ▼] [+ Add]   │
├─────────────────────────────────────────┤
│ Main Content                            │
└─────────────────────────────────────────┘
```

**Pros:**
- ✅ Always visible
- ✅ Quick access
- ✅ Doesn't take permanent space
- ✅ Material Design pattern

**Cons:**
- ❌ Limited space for many filters
- ❌ Complex filters need modals
- ❌ Can clutter toolbar

---

#### Option C: Both (Context-Dependent)
```
// Simple filters: Toolbar
<IQPanelView toolbar={{ filters: [...] }}>

// Complex filters: Left sidebar
<IQPanelView leftSidebarTabs={[{ id: 'filters', ... }]}>
```

**When to use which:**
- **Toolbar:** 2-4 simple dropdowns (Status, Role, Date)
- **Sidebar:** 5+ filters, or complex filters (ranges, multi-select)

**Pros:**
- ✅ Right tool for right job
- ✅ Flexible

**Cons:**
- ❌ Inconsistent
- ❌ Developers must decide

---

## Is Current IQPanel Limited?

### Current Limitations

1. **Structural Rigidity**
   ```tsx
   // Current: Everything in children
   <IQPanelView>
     <Alert /> // ← Header-ish
     <Toolbar /> // ← Custom toolbar
     <Table /> // ← Content
   </IQPanelView>
   ```
   - No semantic structure
   - Can't optimize layouts
   - Hard to standardize

2. **Chat Integration Issues**
   - Bottom position conflicts with tables
   - Messages take over entire main area
   - `pb-32` hack for clearance
   - No alternative positioning

3. **No Built-in Sections**
   - No header section
   - No toolbar section
   - No standardized layout

4. **Selection Mode Missing**
   - No built-in selected rows toolbar
   - Each page implements differently
   - Inconsistent UX

---

## Alternative Architecture: Composed Components

### Approach 1: Compound Components Pattern

```tsx
<IQPanel>
  <IQPanel.Header
    title="Users"
    description="Optional description"
    icon={<Users />}
  />

  <IQPanel.Toolbar>
    <IQPanel.Search
      placeholder="Search users..."
      value={searchQuery}
      onChange={setSearchQuery}
    />
    <IQPanel.Filters>
      <FilterButton label="Status" />
      <FilterButton label="Role" />
    </IQPanel.Filters>
    <IQPanel.Actions>
      <Button>Add User</Button>
    </IQPanel.Actions>
  </IQPanel.Toolbar>

  <IQPanel.Content>
    <LinearTable ... />
  </IQPanel.Content>

  <IQPanel.Sidebar position="left">
    {/* Filters or navigation */}
  </IQPanel.Sidebar>

  <IQPanel.Sidebar position="right">
    {/* Stats or details */}
  </IQPanel.Sidebar>

  <IQPanel.Chat position="bottom">
    {/* Chat integration */}
  </IQPanel.Chat>
</IQPanel>
```

**Pros:**
- ✅ Semantic structure
- ✅ Clear sections
- ✅ Flexible composition
- ✅ Opt-in features
- ✅ Self-documenting

**Cons:**
- ❌ More verbose
- ❌ Breaking change
- ❌ Migration effort

---

### Approach 2: Layout Presets

```tsx
<IQPanel
  layout="table-with-filters"
  header={{ title: "Users" }}
  toolbar={{
    search: { ... },
    filters: [...],
    actions: [...]
  }}
  sidebar={{
    left: { type: 'filters', tabs: [...] },
    right: { type: 'stats', tabs: [...] }
  }}
  chat={{ position: 'bottom' }}
>
  <LinearTable ... />
</IQPanel>
```

**Preset Layouts:**
- `table-with-filters` - Left filters, right stats
- `table-simple` - Just main content + right sidebar
- `chat-focused` - Chat prominent, minimal sidebars
- `dashboard` - Grid layout, no table
- `detail-view` - Left nav, center content, right details

**Pros:**
- ✅ Single component (familiar)
- ✅ Preset patterns (faster)
- ✅ Still flexible via props
- ✅ Easier migration

**Cons:**
- ❌ Large props object
- ❌ Less flexible than compound
- ❌ Presets might not fit all cases

---

### Approach 3: Hybrid (Current + New Components)

```tsx
// Keep IQPanelView for backward compatibility
<IQPanelView>
  <Alert>...</Alert>
  <Table>...</Table>
</IQPanelView>

// New: Standardized components for new pages
<IQTablePage
  title="Users"
  search={{ ... }}
  filters={{ ... }}
  actions={{ ... }}
  data={users}
  columns={columns}
  sidebar={{ stats: <Stats /> }}
/>
```

**New Specialized Components:**
- `IQTablePage` - Standard CRUD table page
- `IQDashboardPage` - Metrics/cards layout
- `IQDetailPage` - Master-detail view
- `IQChatPage` - Chat-first interface

**Pros:**
- ✅ No breaking changes
- ✅ Gradual adoption
- ✅ Purpose-built components
- ✅ Less boilerplate

**Cons:**
- ❌ Multiple component types to learn
- ❌ When to use which?
- ❌ More maintenance

---

## Discussion Framework

### Key Questions for You:

1. **Architecture Philosophy**
   - Keep IQPanel as single flexible component?
   - Move to compound components pattern?
   - Create specialized page components?
   - Hybrid approach?

2. **Migration Strategy**
   - Break everything and migrate?
   - Backward compatible + new features?
   - Gradual deprecation?

3. **Developer Experience**
   - Prefer explicit composition (compound)?
   - Prefer configuration (props)?
   - Prefer specialized components?

4. **Chat Integration Priority**
   - Keep chat at bottom (good enough)?
   - Need flexible positioning now?
   - Defer chat improvements to later?

5. **Standardization Level**
   - Strict (one way to do things)?
   - Flexible (multiple patterns OK)?
   - Opinionated defaults but allow override?

---

## My Initial Thoughts (Open to Discussion)

### For Short-term (Next 2 weeks)

**Keep IQPanel, Add Optional Features:**
```tsx
<IQPanelView
  // NEW: Optional toolbar
  toolbar={{
    search: { ... },
    filters: [...],
    primaryAction: { ... }
  }}

  // EXISTING: Sidebars
  leftSidebarTabs={...}
  sidebarTabs={...}

  // EXISTING: Chat
  quickActions={...}
  showChat={true}
>
  {/* Clean content - no more manual toolbars */}
  <LinearTable ... />
</IQPanelView>
```

**Why:**
- ✅ Minimal breaking changes
- ✅ Solves immediate problems (toolbar, search)
- ✅ Can migrate incrementally
- ✅ Test with 1-2 pages first

---

### For Long-term (Phase 2)

**Consider Compound Components:**
```tsx
<IQPanel>
  <IQPanel.Toolbar>
    <IQPanel.Search />
    <IQPanel.Filters />
  </IQPanel.Toolbar>
  <IQPanel.Content>
    <LinearTable />
  </IQPanel.Content>
  <IQPanel.Chat position="sidebar" />
</IQPanel>
```

**Why:**
- ✅ More semantic
- ✅ Better DX
- ✅ Easier to standardize
- ✅ Modern React pattern

---

## What Do You Think?

**Questions for Discussion:**

1. Do you like the compound components approach or prefer props-based?
2. Should we keep chat at bottom or make it configurable?
3. Toolbar: built-in vs custom per page?
4. Filters: sidebar, toolbar, or both depending on complexity?
5. Migration: big bang or incremental?

**Let's discuss and decide the direction!**
