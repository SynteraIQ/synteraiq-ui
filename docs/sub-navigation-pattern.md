# Sub-Navigation Pattern

## Overview

The Sub-Navigation pattern provides a clean, scalable way to handle secondary navigation within main sections of the application. This pattern is used when a main navigation item needs to be broken down into multiple sub-views.

## Design Philosophy

**Inspired by:** Linear.app, GitHub, Notion
**Pattern:** Horizontal sub-tabs below main navigation
**Goal:** Clear visual hierarchy without overlapping content

## When to Use Sub-Navigation

### ✅ Use Sub-Tabs When:
- A main section has 2-5 related sub-views
- Sub-views are of equal importance
- Users frequently switch between sub-views
- Content is closely related (e.g., Budget → Allocations/Movements)

### ❌ Avoid Sub-Tabs When:
- Only one view exists (use main nav only)
- More than 5 sub-views (consider restructuring)
- Sub-views are independent features (use main nav instead)
- Rarely accessed views (use action buttons instead)

## Implementation

### Component: SubNavTabs

```tsx
import { SubNavTabs, type SubNavTab } from '@synteraiq/design-system';

const subTabs: SubNavTab[] = [
  { id: 'view1', label: 'View 1', route: '/base-route' },
  { id: 'view2', label: 'View 2', route: '/base-route/view2' },
];

<SubNavTabs tabs={subTabs} baseRoute="/base-route" />
```

### Location in Page Hierarchy

```
┌──────────────────────────────────────────────────────┐
│ Header (Account/Workspace level)                     │
├──────────────────────────────────────────────────────┤
│ Main Navigation (Playbook SubNav)                    │
│ [Overview] [Approval Chains] [AOP] [Budget*] ...     │ ← Main Nav
├──────────────────────────────────────────────────────┤
│ Sub-Navigation (SubNavTabs)                          │
│         [Allocations*] [Movements]                   │ ← Sub-Tabs
├──────────────────────────────────────────────────────┤
│                                                       │
│ Page Content (IQPanel)                              │
│                                                       │
└──────────────────────────────────────────────────────┘
```

### File Structure Pattern

```
/budget/
├── page.tsx                    # Allocations (default view)
│   └── Uses <SubNavTabs />
├── views/
│   ├── BudgetView.tsx
│   └── BudgetAllocationsView.tsx
└── movements/
    ├── page.tsx                # Movements view
    │   └── Uses <SubNavTabs />
    └── views/
        ├── BudgetMovementsViewWrapper.tsx
        └── BudgetMovementsView.tsx
```

## Example: Budget with Sub-Tabs

### Navigation Configuration

```tsx
// playbook-navigation-v2.ts
export const CAPEX_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [
  {
    id: 'budget',
    label: 'Budget',
    route: '/budget',
    type: 'link'  // NOT dropdown - sub-tabs handle this
  }
];
```

### Page Implementation

```tsx
// budget/page.tsx
'use client';

import { SubNavTabs } from '@synteraiq/design-system';
import { useParams } from 'next/navigation';

export default function BudgetPage() {
  const params = useParams();
  const baseRoute = `/${params.slug}/playbooks/${params.playbookSlug}/budget`;

  const subTabs = [
    { id: 'allocations', label: 'Allocations', route: baseRoute },
    { id: 'movements', label: 'Movements', route: `${baseRoute}/movements` },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <SubNavTabs tabs={subTabs} baseRoute={baseRoute} />
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
```

### Sub-Page Implementation

```tsx
// budget/movements/page.tsx
'use client';

import { SubNavTabs } from '@synteraiq/design-system';

export default function BudgetMovementsPage() {
  // Same subTabs configuration as parent
  const subTabs = [
    { id: 'allocations', label: 'Allocations', route: baseRoute },
    { id: 'movements', label: 'Movements', route: `${baseRoute}/movements` },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <SubNavTabs tabs={subTabs} baseRoute={baseRoute} />
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
```

## Styling Guidelines

### Design Tokens

```tsx
// SubNavTabs component styling
- Height: h-9 (36px)
- Background: bg-background/95 with backdrop-blur
- Border: border-b border-border/40
- Text: text-xs font-medium
- Active: bg-muted text-foreground
- Inactive: text-muted-foreground hover:text-foreground
- Spacing: px-6 (horizontal padding), gap-1 (between tabs)
```

### Visual Hierarchy

- **Main Nav:** Larger text, prominent, full-width tabs
- **Sub-Nav:** Smaller text, subdued, compact tabs
- **Clear distinction** between levels through size and color

## Common Use Cases

### 1. Budget (Current Implementation)
```
Budget
├── Allocations (default)
└── Movements
```

### 2. Future: Work Orders (FieldIQ)
```
Work Orders
├── Scheduled
├── In Progress
└── Completed
```

### 3. Future: Documents (KnowledgeIQ)
```
Documents
├── Policies
├── Procedures
└── Templates
```

### 4. Future: Reports
```
Reports
├── Financial
├── Operational
└── Custom
```

## Migration from Dropdowns

### Before (Dropdown Pattern - ❌ Overlapping Issue)

```tsx
// Navigation config
{
  id: 'budget',
  label: 'Budget',
  type: 'dropdown',
  items: [
    { id: 'allocations', label: 'Allocations', route: '/budget' },
    { id: 'movements', label: 'Movements', route: '/budget/movements' }
  ]
}

// Page with tabs
<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList>
    <TabsTrigger value="allocations">Allocations</TabsTrigger>
    <TabsTrigger value="movements">Movements</TabsTrigger>
  </TabsList>
  <TabsContent value="allocations">...</TabsContent>
  <TabsContent value="movements">...</TabsContent>
</Tabs>
```

### After (Sub-Tabs Pattern - ✅ Clean)

```tsx
// Navigation config
{
  id: 'budget',
  label: 'Budget',
  route: '/budget',
  type: 'link'
}

// Page with sub-tabs
<SubNavTabs tabs={subTabs} baseRoute={baseRoute} />
<IQPanel views={views} />
```

## Benefits

### User Experience
- ✅ No content overlap
- ✅ Clear visual hierarchy
- ✅ Familiar pattern (Linear, GitHub)
- ✅ Persistent navigation
- ✅ Direct URL access to sub-views

### Developer Experience
- ✅ Reusable component
- ✅ Simple configuration
- ✅ Type-safe
- ✅ Consistent across app
- ✅ Easy to add new sub-views

### Scalability
- ✅ Works for any playbook
- ✅ Handles 2-5 sub-views well
- ✅ Future-proof pattern
- ✅ Maintainable

## Accessibility

- **Keyboard Navigation:** Tab through sub-tabs, Enter to navigate
- **Screen Readers:** Clear labels and active state
- **Focus Management:** Visible focus indicators
- **Semantic HTML:** Uses proper Link components

## Performance

- **Client-side Navigation:** Instant switching with Next.js Link
- **Minimal Re-renders:** Only active tab re-renders
- **Small Bundle Size:** Lightweight component (<1KB)
- **Optimized Rendering:** Only renders visible content

## Best Practices

### DO ✅
- Use 2-5 sub-tabs per section
- Keep labels short (1-2 words)
- Make default view obvious (usually first tab)
- Ensure all sub-tabs share context
- Keep sub-tab order logical

### DON'T ❌
- Use for unrelated features
- Mix with dropdowns (choose one pattern)
- Create more than 5 sub-tabs
- Hide critical functionality in sub-tabs
- Change sub-tabs dynamically based on content

## Testing Checklist

- [ ] Sub-tabs render correctly on parent page
- [ ] Sub-tabs render correctly on sub-pages
- [ ] Active state updates on navigation
- [ ] Direct URL access works for all sub-views
- [ ] Keyboard navigation works
- [ ] Mobile responsive (may collapse to dropdown on small screens)
- [ ] No content overlap with any screen size
- [ ] Proper spacing and alignment

## Future Enhancements

### Potential Features
- **Responsive Collapse:** Dropdown on mobile, tabs on desktop
- **Badge Support:** Show counts/notifications on tabs
- **Icons:** Optional icons alongside labels
- **Sticky Behavior:** Stick to top on scroll
- **Loading States:** Show loading indicator during navigation

### Extensibility
The pattern is designed to support future enhancements while maintaining backward compatibility.

## Related Documentation

- [Naming Conventions](./naming-conventions.md)
- [IQPanel V2 Requirements](./iqpanel-v2-requirements.md)
- [Navigation Architecture](./navigation-architecture.md)

## Support

For questions or issues with the sub-navigation pattern:
1. Check this documentation
2. Review existing implementations (Budget)
3. Consult design system team
4. Create GitHub issue if needed

---

**Last Updated:** 2025-11-07
**Version:** 1.0
**Status:** Active Implementation
