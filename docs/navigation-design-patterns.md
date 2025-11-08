# Navigation Design Patterns

## Overview

This document outlines the navigation design patterns established for the SynteraIQ platform. These patterns ensure consistency, maintainability, and scalability across all modules and playbooks.

## Core Principles

### 1. No Hardcoding
**❌ NEVER hardcode playbook-specific navigation items in shared components**

Playbook navigation must be driven by configuration, not hardcoded in components.

```tsx
// ❌ BAD - Hardcoded in PlaybookIQPanelView
const budgetSubTabs: SubNavTab[] = [
  { id: 'allocations', label: 'Allocations', route: `${baseHref}/budget` },
  { id: 'movements', label: 'Movements', route: `${baseHref}/budget/movements` },
];

// ✅ GOOD - Configuration-driven
// Define in playbook-specific config file
// /src/config/playbook-navigation/capex-navigation.ts
export const capexSubNavConfig = {
  budget: [
    { id: 'allocations', label: 'Allocations', route: '/budget' },
    { id: 'movements', label: 'Movements', route: '/budget/movements' },
  ],
};
```

**Why?**
- Budget navigation is specific to CapEx playbook
- Other playbooks (FieldIQ, KnowledgeIQ) have different navigation needs
- Shared components must remain playbook-agnostic
- Configuration allows easy customization per playbook

### 2. Configuration Over Code
All navigation should be defined in configuration files, not embedded in components.

**Configuration Location:**
```
/src/config/
├── playbook-navigation-v2.ts          # Main playbook tabs
├── playbook-navigation/               # Playbook-specific configs
│   ├── capex-navigation.ts           # CapEx-specific sub-nav
│   ├── fieldiq-navigation.ts         # FieldIQ-specific sub-nav
│   └── knowledgeiq-navigation.ts     # KnowledgeIQ-specific sub-nav
```

### 3. Playbook-Agnostic Components
Shared components must accept configuration as props, never assume specific playbook structure.

```tsx
// ✅ GOOD - Generic, reusable
export const PlaybookIQPanelView = (props: PlaybookIQPanelViewProps) => {
  const { playbook, subNavConfig } = usePlaybookFromRoute();

  // Get sub-nav from playbook config
  const subTabs = subNavConfig?.[currentSection];

  return (
    <IQPanelView {...props}>
      {tabs.length > 0 && <PlaybookSubNavWithDropdown {...} />}
      {subTabs && <SubNavTabs tabs={subTabs} />}
      {props.children}
    </IQPanelView>
  );
};
```

## Navigation Hierarchy

### Level 1: Account/Workspace Navigation
**Location:** Left Navigation (LeftNav.tsx)

**Pattern:**
- Account-level modules (Overview, Assistants, Playbooks, Workflows)
- Workspace-level management (Overview, Users, Settings)
- Playbook instances (enabled in workspace)

**Configuration:** Managed by hooks and context
- `useNavItems` hook generates items dynamically
- Based on user permissions and workspace context

### Level 2: Playbook Main Navigation
**Location:** Horizontal bar below top bar (PlaybookSubNavWithDropdown)

**Pattern:**
- Main sections of a playbook (e.g., Allocations, Proposals, Approvals)
- Defined in `playbook-navigation-v2.ts`
- Shared across all instances of that playbook type

**Configuration File:** `/src/config/playbook-navigation-v2.ts`

```tsx
export const capexPlaybookTabs = [
  { id: 'allocations', label: 'Allocations', route: '/allocations', type: 'link' },
  { id: 'proposals', label: 'Proposals', route: '/proposals', type: 'link' },
  { id: 'approvals', label: 'Approvals', route: '/approvals', type: 'link' },
  { id: 'budget', label: 'Budget', route: '/budget', type: 'link' },
  // ... more tabs
];
```

### Level 3: Sub-Navigation (SubNavTabs)
**Location:** Horizontal bar below Level 2 (inside PlaybookIQPanelView)

**Pattern:**
- Secondary navigation within a main section
- Only appears when on relevant pages
- Example: Budget → Allocations/Movements

**IMPORTANT:** Must be playbook-specific, never hardcoded in shared components

**Configuration Pattern:**

```tsx
// /src/config/playbook-navigation/capex-navigation.ts
export const capexSubNavigation = {
  budget: [
    { id: 'allocations', label: 'Allocations', route: '/budget' },
    { id: 'movements', label: 'Movements', route: '/budget/movements' },
  ],
  // Future: Could add sub-nav for other sections
  // approvals: [
  //   { id: 'pending', label: 'Pending', route: '/approvals' },
  //   { id: 'history', label: 'History', route: '/approvals/history' },
  // ],
};

// Usage in PlaybookIQPanelView (pseudo-code)
const subNavConfig = getPlaybookSubNavConfig(playbook.code); // Gets capexSubNavigation
const currentSection = getCurrentSection(pathname); // e.g., 'budget'
const subTabs = subNavConfig?.[currentSection];

{subTabs && <SubNavTabs tabs={subTabs} baseRoute={`${baseHref}/${currentSection}`} />}
```

## Component Responsibilities

### PlaybookIQPanelView
**Purpose:** Wrapper that injects playbook navigation chrome

**Responsibilities:**
- Render PlaybookSubNavWithDropdown (Level 2)
- Conditionally render SubNavTabs based on route and config (Level 3)
- Wrap content in IQPanelView
- **MUST remain playbook-agnostic**

**What it should NOT do:**
- ❌ Hardcode specific playbook navigation items
- ❌ Know about CapEx, FieldIQ, or any specific playbook
- ❌ Hardcode section names like 'budget', 'approvals', etc.

### Layout.tsx (Playbook Layout)
**Purpose:** Handle playbook context and loading states

**Responsibilities:**
- Fetch playbook data from API
- Handle loading/error states
- Provide playbook context to children
- Render children (navigation handled by PlaybookIQPanelView)

**What it should NOT do:**
- ❌ Render navigation components directly
- ❌ Know about specific navigation structure

### Page Components
**Purpose:** Render page-specific content

**Responsibilities:**
- Define IQPanel views
- Wrap content in PlaybookIQPanelView
- Pass page-specific props (actions, sidebar tabs, etc.)

**Pattern:**
```tsx
export default function BudgetPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'budget',
      mainComponent: <BudgetView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
```

## Design System Components

### SubNavTabs
**Purpose:** Render horizontal sub-navigation tabs

**Props:**
```tsx
interface SubNavTabsProps {
  tabs: SubNavTab[];      // Configuration-driven tabs
  baseRoute: string;      // Base route for active state matching
  className?: string;
}
```

**Design:**
- Linear.app inspired: clean, minimal
- Soft borders, subtle backgrounds
- Active state clearly visible
- Smaller/subdued compared to main nav

**When to use:**
- Secondary navigation within a main section
- 2-4 items per section
- Clear, distinct destinations

**When NOT to use:**
- Single destination (no need for tabs)
- More than 4 items (consider dropdown or different pattern)
- Dynamic/user-generated content (use different pattern)

### PlaybookSubNavWithDropdown
**Purpose:** Render main playbook navigation with overflow handling

**Props:**
```tsx
interface PlaybookSubNavWithDropdownProps {
  playbook: PlaybookInfo;
  tabs: PlaybookTab[];
  baseHref: string;
  currentPath: string;
  onNavigate: (path: string) => void;
}
```

**Features:**
- Responsive: shows as many tabs as fit, overflows to dropdown
- Playbook branding (icon, color)
- Active state highlighting
- Smooth transitions

## Configuration Best Practices

### 1. Organize by Playbook
```
/src/config/playbook-navigation/
├── capex-navigation.ts
├── fieldiq-navigation.ts
├── knowledgeiq-navigation.ts
└── index.ts  # Re-exports
```

### 2. Use TypeScript Types
```tsx
export interface PlaybookSubNavConfig {
  [section: string]: SubNavTab[];
}

export interface SubNavTab {
  id: string;
  label: string;
  route: string;
}
```

### 3. Keep Configuration Co-located with Playbook
```tsx
// capex-navigation.ts
export const capexConfig = {
  // Main tabs (Level 2)
  mainTabs: [...],

  // Sub-navigation (Level 3)
  subNavigation: {
    budget: [...],
    approvals: [...],
  },

  // Quick actions (playbook-specific)
  quickActions: {...},
};
```

### 4. Make Configuration Discoverable
```tsx
// index.ts
import { capexConfig } from './capex-navigation';
import { fieldiqConfig } from './fieldiq-navigation';

export const playbookNavigationConfigs = {
  capex: capexConfig,
  fieldiq: fieldiqConfig,
  // ... more playbooks
};

export const getPlaybookNavConfig = (playbookCode: string) => {
  return playbookNavigationConfigs[playbookCode.toLowerCase()];
};
```

## Common Patterns

### Pattern 1: Conditional Sub-Navigation
```tsx
// Get playbook-specific config
const navConfig = getPlaybookNavConfig(playbook.code);

// Determine current section from pathname
const currentSection = getCurrentSection(pathname); // e.g., 'budget'

// Get sub-tabs for current section (if any)
const subTabs = navConfig?.subNavigation?.[currentSection];

// Render if exists
{subTabs && (
  <SubNavTabs
    tabs={subTabs}
    baseRoute={`${baseHref}/${currentSection}`}
  />
)}
```

### Pattern 2: Header Actions
All table components support `additionalActions` or `headerActions` prop:

```tsx
<LinearTable
  data={items}
  columns={columns}
  headerActions={
    <>
      <Button onClick={handleCreate}>Create</Button>
      <Button onClick={handleUpload}>Upload</Button>
    </>
  }
/>
```

**Styling convention:**
- Height: `h-7`
- Padding: `px-2`
- Text size: `text-xs`
- Icons: `h-3 w-3`

### Pattern 3: Page Layout Wrapper
```tsx
// Standard page wrapper pattern
export default function PlaybookSectionPage() {
  return (
    <IQPanelWrapper>
      <PlaybookRouteProvider>
        <IQPanel views={views} />
      </PlaybookRouteProvider>
    </IQPanelWrapper>
  );
}
```

## Migration Checklist

When implementing navigation for a new playbook:

- [ ] Create playbook-specific navigation config file
- [ ] Define main tabs (Level 2) in `playbook-navigation-v2.ts`
- [ ] Define sub-navigation (Level 3) in playbook config
- [ ] Ensure no hardcoded navigation in shared components
- [ ] Test navigation at all levels (account, workspace, playbook)
- [ ] Verify active states work correctly
- [ ] Check responsive behavior (mobile, tablet, desktop)
- [ ] Document playbook-specific navigation patterns

## Anti-Patterns to Avoid

### ❌ Hardcoding Playbook Navigation
```tsx
// ❌ BAD - Hardcoded in shared component
export const PlaybookIQPanelView = (props) => {
  const showBudgetSubTabs = pathname?.startsWith(`${baseHref}/budget`);
  const budgetSubTabs = [
    { id: 'allocations', label: 'Allocations', route: `${baseHref}/budget` },
    { id: 'movements', label: 'Movements', route: `${baseHref}/budget/movements` },
  ];
  // ...
};
```

### ❌ Playbook-Specific Logic in Shared Components
```tsx
// ❌ BAD - Component knows about specific playbooks
if (playbook.code === 'capex') {
  // Special handling for CapEx
} else if (playbook.code === 'fieldiq') {
  // Special handling for FieldIQ
}
```

### ❌ Inconsistent Navigation Levels
```tsx
// ❌ BAD - Mixing navigation levels
// Don't put Level 3 navigation in Level 2 configuration
```

### ❌ Direct Imports in Shared Components
```tsx
// ❌ BAD - Shared component importing playbook-specific config
import { capexSubNavigation } from '@/config/playbook-navigation/capex-navigation';
```

## Future Considerations

### Planned Enhancements

1. **Dynamic Sub-Navigation Registry**
   - Centralized registry for all playbook sub-navigation
   - Runtime configuration loading
   - Hot-reload capability for development

2. **Permission-Based Navigation**
   - Hide/show tabs based on user permissions
   - Disable tabs user can't access
   - Show lock icon for premium features

3. **Analytics Integration**
   - Track navigation usage
   - Identify unused sections
   - Optimize based on user behavior

4. **Breadcrumb Navigation**
   - Auto-generate breadcrumbs from navigation hierarchy
   - Consistent with existing patterns
   - Improve wayfinding for deep pages

5. **Mobile Navigation**
   - Responsive patterns for mobile devices
   - Bottom sheet navigation for mobile
   - Gesture support

## Testing Guidelines

### Navigation Testing Checklist

- [ ] All navigation levels work independently
- [ ] Active states update correctly on navigation
- [ ] Back/forward browser buttons work
- [ ] Deep linking works (direct URL access)
- [ ] Navigation persists on page reload
- [ ] Loading states don't cause navigation flicker
- [ ] Error states show appropriate fallbacks
- [ ] Accessibility: keyboard navigation works
- [ ] Accessibility: screen reader announcements
- [ ] Mobile: touch targets are adequate (min 44x44px)

### Configuration Testing

- [ ] Invalid playbook codes handled gracefully
- [ ] Missing configuration doesn't break UI
- [ ] Malformed routes are caught and reported
- [ ] TypeScript types prevent invalid configs

## Related Documentation

- [Sub-Navigation Pattern](/docs/sub-navigation-pattern.md) - Detailed SubNavTabs implementation
- [Naming Conventions](/docs/naming-conventions.md) - Code naming standards
- [IQPanel V2 Architecture](/docs/architecture/iqpanel-v2.md) - Overall panel architecture
- [Playbook Configuration](/docs/playbook-configuration.md) - Playbook setup guide

## Questions?

For questions or clarifications about navigation patterns:
1. Review this document and related documentation
2. Check existing playbook implementations (CapEx is the reference)
3. Consult the team lead or architecture owner
4. Update this document with new patterns as they emerge
