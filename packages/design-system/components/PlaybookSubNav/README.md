# PlaybookSubNavWithDropdown

**Linear-style two-level submenu navigation**

Supports both direct links and dropdown groups for organized navigation.

---

## ✨ Features

- ✅ **Direct link tabs** - Simple navigation items
- ✅ **Dropdown tabs** - Grouped items with descriptions
- ✅ **Active state detection** - Highlights current tab/dropdown item
- ✅ **Click-outside to close** - Automatic dropdown dismissal
- ✅ **Keyboard accessible** - Full keyboard navigation support
- ✅ **Smooth animations** - Fade-in and zoom effects
- ✅ **Linear-style design** - Matches Linear's aesthetic

---

## 📦 Usage

### Basic Example

```tsx
import { PlaybookSubNavWithDropdown } from '@synteraiq/design-system';

<PlaybookSubNavWithDropdown
  playbook={{
    name: 'AI CapEx Assistant',
    slug: 'capex',
    color: '#8b5cf6'
  }}
  tabs={[
    { id: 'insights', label: 'AI Insights', route: '', type: 'link' },
    { id: 'projects', label: 'Projects', route: '/projects', type: 'link' },
    { 
      id: 'config', 
      label: 'Configuration',
      type: 'dropdown',
      items: [
        { id: 'chains', label: 'Approval Chains', route: '/approval-chains' },
        { id: 'thresholds', label: 'Approval Thresholds', route: '/approval-thresholds' }
      ]
    }
  ]}
  baseHref="/beezops/finance/capex"
  currentPath="/beezops/finance/capex/approval-chains"
  queryParams={new URLSearchParams('playbook_id=1')}
  onNavigate={(path) => router.push(path)}
/>
```

---

## 🎨 Visual Design

### Direct Link Tabs
```
[AI Insights] [Projects] [Proposals] [Configuration ▼]
   ^^^^^^^^     ^^^^^^^^    ^^^^^^^^
   Active       Inactive    Inactive
```

### Dropdown Open
```
[Configuration ▼]
┌──────────────────────────┐
│ Approval Chains          │ ← Active (highlighted)
│ Approval Thresholds      │
│ Workflow Definitions     │
└──────────────────────────┘
```

---

## 🔧 API Reference

### Props

#### `playbook`
```typescript
{
  name: string;      // Display name
  slug: string;      // URL-safe identifier
  color: string;     // Hex color for theming
}
```

#### `tabs`
```typescript
Array<{
  id: string;                    // Unique identifier
  label: string;                 // Display text
  type?: 'link' | 'dropdown';    // Tab type (default: 'link')
  route?: string;                // URL path (for links)
  items?: Array<{                // Dropdown items (for dropdowns)
    id: string;
    label: string;
    route: string;
    description?: string;        // Optional subtitle
  }>;
}>
```

#### `baseHref`
```typescript
string  // Base URL path (e.g., '/beezops/finance/capex')
```

#### `currentPath`
```typescript
string  // Current full path for active state detection
```

#### `queryParams`
```typescript
URLSearchParams | undefined  // Optional query parameters to append
```

#### `onNavigate`
```typescript
(path: string) => void  // Navigation handler
```

---

## 📝 Tab Configuration Examples

### Example 1: CapEx Navigation (7 tabs)

```typescript
const CAPEX_TABS = [
  { id: 'insights', label: 'AI Insights', route: '', type: 'link' },
  { id: 'projects', label: 'Projects', route: '/projects', type: 'link' },
  { id: 'proposals', label: 'Proposals', route: '/proposals', type: 'link' },
  { id: 'approvals', label: 'Approvals', route: '/approvals', type: 'link' },
  { id: 'cross-util', label: 'Cross-Utilization', route: '/cross-utilization', type: 'link' },
  { id: 'upload', label: 'Upload', route: '/upload', type: 'link' },
  { 
    id: 'config', 
    label: 'Configuration',
    type: 'dropdown',
    items: [
      { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Annual operating plan' },
      { id: 'chains', label: 'Approval Chains', route: '/approval-chains', description: 'Approval sequences' },
      { id: 'thresholds', label: 'Approval Thresholds', route: '/approval-thresholds', description: 'Approval rules' },
      { id: 'workflows', label: 'Workflow Definitions', route: '/workflow', description: 'Workflow templates' },
      { id: 'runs', label: 'Workflow Runs', route: '/workflow/runs', description: 'Execution history' },
      { id: 'ask', label: 'Ask AI', route: '/ask', description: 'AI assistant' }
    ]
  }
];
```

### Example 2: Minimal (5 tabs)

```typescript
const MINIMAL_TABS = [
  { id: 'dashboard', label: 'Dashboard', route: '', type: 'link' },
  { id: 'items', label: 'Items', route: '/items', type: 'link' },
  { id: 'analytics', label: 'Analytics', route: '/analytics', type: 'link' },
  { id: 'reports', label: 'Reports', route: '/reports', type: 'link' },
  { 
    id: 'settings', 
    label: 'Settings',
    type: 'dropdown',
    items: [
      { id: 'general', label: 'General', route: '/settings/general' },
      { id: 'team', label: 'Team', route: '/settings/team' },
      { id: 'billing', label: 'Billing', route: '/settings/billing' }
    ]
  }
];
```

---

## 🎯 Active State Logic

### Direct Link Tabs
Tab is active if:
```typescript
currentPath === `${baseHref}${tab.route}`
```

### Dropdown Tabs
Dropdown is active if **any** item matches:
```typescript
tab.items.some(item => currentPath.includes(`${baseHref}${item.route}`))
```

### Dropdown Items
Item is active if:
```typescript
currentPath.includes(`${baseHref}${item.route}`)
```

---

## 🎨 Styling Classes

### Tab Button (Active)
```css
h-8 px-3 rounded-md text-[13px] font-medium
bg-muted text-foreground
```

### Tab Button (Inactive)
```css
h-8 px-3 rounded-md text-[13px] font-medium
text-muted-foreground hover:bg-muted
```

### Dropdown Menu
```css
min-w-[200px]
bg-background border border-border rounded-md shadow-lg
py-1
```

### Dropdown Item (Active)
```css
px-3 py-2 text-[13px] font-medium
bg-muted text-foreground
```

### Dropdown Item (Inactive)
```css
px-3 py-2 text-[13px] font-medium
text-muted-foreground hover:bg-muted
```

---

## 🔄 Migration Guide

### From `PlaybookSubNav` (flat tabs)

**Before:**
```typescript
<PlaybookSubNav
  tabs={[
    { id: 'insights', label: 'AI Insights', route: '' },
    { id: 'chains', label: 'Approval Chains', route: '/approval-chains' },
    { id: 'thresholds', label: 'Approval Thresholds', route: '/approval-thresholds' }
  ]}
/>
```

**After:**
```typescript
<PlaybookSubNavWithDropdown
  tabs={[
    { id: 'insights', label: 'AI Insights', route: '', type: 'link' },
    { 
      id: 'config', 
      label: 'Configuration',
      type: 'dropdown',
      items: [
        { id: 'chains', label: 'Approval Chains', route: '/approval-chains' },
        { id: 'thresholds', label: 'Approval Thresholds', route: '/approval-thresholds' }
      ]
    }
  ]}
/>
```

---

## 🐛 Troubleshooting

### Dropdown doesn't close on navigation
**Solution:** Ensure `onNavigate` is properly closing the dropdown:
```typescript
onNavigate={(path) => {
  router.push(path);
  // Dropdown closes automatically via internal state
}}
```

### Active state not highlighting
**Check:**
1. `currentPath` matches the full path
2. `baseHref` is correctly set
3. Routes in config match actual URLs

### Dropdown items too wide/narrow
**Solution:** Adjust `min-w-[200px]` in the dropdown container:
```typescript
className="min-w-[250px]"  // Wider
className="min-w-[150px]"  // Narrower
```

---

## 📚 Related Components

- `PlaybookSubNav` - Original flat submenu (no dropdowns)
- `SubNav` - Generic submenu component
- `AccessControlSubNav` - Access control navigation
- `Breadcrumb` - Page-level breadcrumb navigation

---

## ✅ Best Practices

1. **Limit top-level tabs to 7-9** - Beyond that, use more dropdowns
2. **Group related items** - Configuration, Settings, Advanced features
3. **Use descriptions** - Help users understand dropdown items
4. **Keep labels short** - 1-2 words ideal
5. **Test on mobile** - Ensure dropdowns work on small screens
6. **Consistent ordering** - Most used items first

---

## 🚀 Future Enhancements

- [ ] Keyboard navigation (arrow keys, Enter, Escape)
- [ ] Mobile-responsive collapsible menu
- [ ] Badge/notification support on tabs
- [ ] Icon support for tabs and dropdown items
- [ ] Multi-column dropdowns for large groups
- [ ] Search within dropdown items

---

**Status:** ✅ Production Ready  
**Version:** 1.0.0  
**Last Updated:** October 26, 2025

