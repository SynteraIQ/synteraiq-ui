# Toolbar & Page Info Research Findings
**Date:** 2025-01-07
**Based on:** Linear, Notion, Airtable, Material Design, SAP Fiori

---

## Q1: Do we really need Page Info section?

### Finding: **MOSTLY NO** - Top apps don't use prominent info alerts

**Linear:**
- ❌ No page description/info alert
- ✅ Simple page title only
- ✅ All context in left sidebar navigation
- **Takeaway:** Trust the navigation to provide context

**Notion:**
- ⚠️ Optional page title and description
- ✅ User can add description if needed
- ✅ Not a system-level requirement
- **Takeaway:** Make it optional, not required

**Airtable:**
- ❌ No page info alerts
- ✅ Interface name in top breadcrumb
- ✅ Views provide context
- **Takeaway:** Name + breadcrumb is enough

**Material Design:**
- ❌ No prominent alerts for table pages
- ✅ Header with title only
- ✅ Actions and filters in toolbar
- **Takeaway:** Keep it minimal

### Recommendation for Q1:

**REMOVE the prominent info alert** ("Manage users, assign roles...")

**Instead:**
```
Navigation already says: "ORGANIZATION > Users"
```

**If we really need context:**
- Put it in a hover tooltip on the page icon
- Add to onboarding/help docs
- Show once in a dismissible banner (first visit)

**Exception:** Use alerts for:
- ⚠️ Warnings (e.g., "API sync disabled")
- ℹ️ Temporary announcements (e.g., "New feature available")
- ❌ Errors (e.g., "Failed to load data")

---

## Q2: How do others do toolbar layout?

### Finding: **SINGLE ROW ALWAYS**

### Linear Pattern (Most Common)

```
┌─────────────────────────────────────────────────────────┐
│ [🔍 Search] [Filter ▼] [Group ▼] [Sort ▼]    [+ New]   │
└─────────────────────────────────────────────────────────┘
```

**Key characteristics:**
- Single compact row
- Search on far left (most used)
- Filters/controls in middle
- Primary action on far right
- All actions visible at once
- No scrolling needed

### Airtable Pattern

```
┌─────────────────────────────────────────────────────────┐
│ [🔍] [Hide fields ▼] [Filter] [Group] [Sort]  [+ Add]  │
└─────────────────────────────────────────────────────────┘
```

**Same principles:**
- Single row
- Visual hierarchy (primary action stands out)
- All controls accessible

### SAP Fiori Pattern (Enterprise)

```
┌─────────────────────────────────────────────────────────┐
│ [Search.....................] [Filter] [Sort] [⋮ More]  │
└─────────────────────────────────────────────────────────┘
```

**Enterprise variation:**
- Search takes more space (50%+)
- Fewer visible controls
- "More" menu for additional actions
- Still single row

### Material Design Pattern

```
┌─────────────────────────────────────────────────────────┐
│ Title (24 items)              [🔍] [Filter] [Sort] [⋮]  │
└─────────────────────────────────────────────────────────┘
```

**With selection:**
```
┌─────────────────────────────────────────────────────────┐
│ ✓ 3 selected                  [Delete] [Edit] [Export]  │
└─────────────────────────────────────────────────────────┘
```

**Selection mode:**
- Toolbar transforms when rows selected
- Shows count + contextual actions
- Background color change (accent/50)

### Notion Pattern (Database View)

```
┌─────────────────────────────────────────────────────────┐
│ [+ New] [Filter] [Sort] [Search] [Properties] [...]     │
└─────────────────────────────────────────────────────────┘
```

**Slight variation:**
- Primary action first (left)
- All controls visible
- Still single row

---

## Q2 Answer: Single Row - Industry Standard

### Common Patterns Across ALL Apps:

✅ **1. Single Row Always**
- No app uses two rows
- Everything fits in one compact toolbar
- Height: 32-40px typically

✅ **2. Visual Hierarchy**
```
[Primary]                      [Secondary] [Secondary] [Menu]
High contrast                  Normal       Normal      Low
```

✅ **3. Consistent Left-to-Right Order**

**Most Common:**
```
[Search] [Filters] [Actions] ... spacer ... [Primary CTA]
```

**Alternative (Notion):**
```
[Primary CTA] [Filters] [Actions] ... spacer ... [Menu]
```

✅ **4. Responsive Behavior**
- Desktop: All visible
- Tablet: Collapse to icons only
- Mobile: Collapse to "..." menu

✅ **5. Selection State Changes**
```
Default:   [Search] [Filter] [Sort]        [+ New]
Selected:  [✓ 3 selected] [Delete] [Edit]  [Cancel]
```

---

## Recommended Toolbar Layout for IQPanel

### Standard Layout (No Selection)

```tsx
┌──────────────────────────────────────────────────────────────┐
│ [🔍 Search users...     ] [Filter ▼] [Sort ▼]     [+ Add]   │
└──────────────────────────────────────────────────────────────┘
   └─ Takes 40-50% width    └─ Dropdowns  └─ Primary CTA
```

### With Selection

```tsx
┌──────────────────────────────────────────────────────────────┐
│ ✓ 3 users selected        [Delete] [Edit] [Export] [Cancel] │
└──────────────────────────────────────────────────────────────┘
   └─ Count + bg color       └─ Contextual actions
```

### Responsive Breakpoints

**Desktop (≥1280px):**
```
[🔍 Search...] [Filter ▼] [Sort ▼] [Group ▼]    [+ Add User]
```

**Tablet (768-1279px):**
```
[🔍 Search...] [🔽] [↕] [⋮]                      [+]
```

**Mobile (<768px):**
```
[🔍 Search...                              ] [⋮]
```

---

## Implementation Recommendations

### For IQPanel Toolbar

```tsx
interface IQPanelToolbarProps {
  // Search
  search?: {
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    width?: '40%' | '50%' | '60%'; // Default 50%
  };

  // Filter controls
  filters?: {
    label: string;
    component: React.ReactNode; // Custom filter UI
  }[];

  // Sort controls
  sort?: {
    label: string;
    options: SortOption[];
    value: string;
    onChange: (value: string) => void;
  };

  // Primary action
  primaryAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  };

  // Secondary actions (overflow menu)
  secondaryActions?: Action[];

  // Selection mode
  selection?: {
    count: number;
    actions: Action[];
    onClearSelection: () => void;
  };
}
```

### Usage Example

```tsx
<IQPanelView
  toolbar={{
    search: {
      placeholder: "Search users...",
      value: searchQuery,
      onChange: setSearchQuery,
      width: "50%"
    },
    filters: [
      { label: "Status", component: <StatusFilter /> },
      { label: "Role", component: <RoleFilter /> }
    ],
    sort: {
      label: "Sort",
      options: [
        { label: "Name", value: "name" },
        { label: "Created", value: "created_at" }
      ],
      value: sortBy,
      onChange: setSortBy
    },
    primaryAction: {
      label: "Add User",
      icon: <PlusIcon />,
      onClick: () => setShowAddDialog(true)
    },
    selection: selectedRows.length > 0 ? {
      count: selectedRows.length,
      actions: [
        { label: "Delete", onClick: handleDelete },
        { label: "Export", onClick: handleExport }
      ],
      onClearSelection: () => setSelectedRows([])
    } : undefined
  }}
>
  <LinearTable ... />
</IQPanelView>
```

---

## Design Tokens for Toolbar

```tsx
export const toolbarTokens = {
  // Container
  height: 'h-9',           // 36px - compact but comfortable
  padding: 'px-4 py-2',
  background: 'bg-background',
  border: 'border-b border-border/20',

  // Search
  searchWidth: {
    default: 'w-[50%]',
    large: 'w-[60%]',
    small: 'w-[40%]'
  },
  searchHeight: 'h-8',

  // Buttons
  buttonHeight: 'h-7',
  buttonPadding: 'px-3',
  buttonGap: 'gap-2',

  // Spacing
  gap: 'gap-2',           // Between all controls

  // Selection mode
  selectionBg: 'bg-primary/10',
  selectionText: 'text-primary font-medium',
}
```

---

## Final Answers

### Q1: Do we need page info section?
**NO** - Remove the prominent info alert. Navigation provides enough context.

Use alerts only for:
- Warnings/errors
- Temporary announcements
- First-time tips (dismissible)

### Q2: Toolbar layout - Single row?
**YES** - Single row is the industry standard.

**Layout:**
```
[Search 50%] [Filters] [Sort] ... spacer ... [Primary Action]
```

**Selection mode:**
```
[✓ Count] [Contextual Actions] ... spacer ... [Cancel]
```

**Responsive:**
- Desktop: All visible
- Tablet: Icons only
- Mobile: Search + overflow menu

---

## Next Steps

1. ✅ Remove page info alerts from designs
2. ✅ Implement single-row toolbar
3. ✅ Add selection mode support
4. ✅ Make responsive
5. ⏳ Test with Users page first

