# SubNav Component Guide

## Overview

`SubNav` is a generic, reusable Linear-style horizontal tab navigation component. It provides a clean, minimal aesthetic with smooth transitions and active state indicators.

## Design Principles

- **Linear-style aesthetic**: Clean, minimal design with bottom border separator
- **Active state**: Blue underline indicator for current page
- **Hover effects**: Smooth color transitions
- **Framework-agnostic**: No Next.js or React Router dependencies
- **Accessible**: Proper ARIA labels and keyboard navigation
- **Flexible**: Supports badges, custom styling, and various use cases

## Basic Usage

```tsx
import { SubNav, type SubNavTab } from '@synteraiq/design-system';
import { useRouter, usePathname } from 'next/navigation';

const tabs: SubNavTab[] = [
  { key: 'overview', label: 'Overview', href: '/overview' },
  { key: 'settings', label: 'Settings', href: '/settings' },
  { key: 'activity', label: 'Activity', href: '/activity', badge: '12' },
];

export const MyComponent = () => {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <SubNav 
      tabs={tabs}
      currentPath={pathname}
      onNavigate={(href) => router.push(href)}
      ariaLabel="Settings Navigation"
    />
  );
};
```

## With Badges

Badges are useful for showing counts, notifications, or status:

```tsx
const tabs: SubNavTab[] = [
  { 
    key: 'users', 
    label: 'Users', 
    href: '/users',
    badge: '24' // String badge
  },
  { 
    key: 'pending', 
    label: 'Pending', 
    href: '/pending',
    badge: 5 // Number badge
  },
];
```

## Preconfigured SubNavs

Instead of defining tabs every time, create preconfigured components:

### Example: Access Control SubNav

```tsx
// In design-system: AccessControlSubNav.tsx
import { SubNav, type SubNavTab } from './SubNav';

const ACCESS_CONTROL_TABS: SubNavTab[] = [
  { key: 'roles', label: 'Platform Roles', href: '/roles' },
  { key: 'business-roles', label: 'Business Roles', href: '/business-roles' },
  { key: 'assignments', label: 'Role Assignments', href: '/role-mappings' },
];

export const AccessControlSubNav = ({ slug, currentPath, onNavigate }) => {
  const tabsWithSlug = ACCESS_CONTROL_TABS.map(tab => ({
    ...tab,
    href: `/${slug}${tab.href}`
  }));

  return (
    <SubNav
      tabs={tabsWithSlug}
      currentPath={currentPath}
      onNavigate={onNavigate}
      ariaLabel="Access Control Navigation"
    />
  );
};
```

### Usage

```tsx
<AccessControlSubNav 
  slug={accountSlug}
  currentPath={pathname}
  onNavigate={(href) => router.push(href)}
/>
```

## API Reference

### SubNav Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tabs` | `SubNavTab[]` | **required** | Array of tab configurations |
| `currentPath` | `string` | `''` | Current pathname for active state |
| `onNavigate` | `(href: string) => void` | fallback to `window.location.href` | Navigation handler |
| `className` | `string` | `undefined` | Additional CSS classes |
| `ariaLabel` | `string` | `'Navigation'` | Accessible label for screen readers |

### SubNavTab Interface

```tsx
interface SubNavTab {
  key: string;           // Unique identifier
  label: string;         // Display text
  href: string;          // Navigation target
  badge?: string | number; // Optional badge (count, status, etc.)
}
```

## Use Cases

### 1. Settings Navigation

```tsx
const settingsTabs = [
  { key: 'profile', label: 'Profile', href: '/settings/profile' },
  { key: 'security', label: 'Security', href: '/settings/security' },
  { key: 'notifications', label: 'Notifications', href: '/settings/notifications', badge: '3' },
  { key: 'billing', label: 'Billing', href: '/settings/billing' },
];
```

### 2. Project Navigation

```tsx
const projectTabs = [
  { key: 'overview', label: 'Overview', href: `/projects/${id}` },
  { key: 'tasks', label: 'Tasks', href: `/projects/${id}/tasks`, badge: taskCount },
  { key: 'files', label: 'Files', href: `/projects/${id}/files` },
  { key: 'activity', label: 'Activity', href: `/projects/${id}/activity` },
];
```

### 3. Admin Dashboard

```tsx
const adminTabs = [
  { key: 'users', label: 'Users', href: '/admin/users' },
  { key: 'roles', label: 'Roles', href: '/admin/roles' },
  { key: 'permissions', label: 'Permissions', href: '/admin/permissions' },
  { key: 'audit', label: 'Audit Logs', href: '/admin/audit' },
];
```

## Best Practices

### 1. **Keep Labels Short**
- Good: "Users", "Settings", "Activity"
- Bad: "User Management Dashboard", "Application Settings"

### 2. **Use Meaningful Keys**
- Keys should be descriptive and unique
- Good: `'user-profile'`, `'security-settings'`
- Bad: `'tab1'`, `'item2'`

### 3. **Badge Usage**
- Use badges for counts, notifications, or important status
- Keep badge text short (< 3 characters is ideal)
- Don't overuse badges (max 1-2 per navigation)

### 4. **Aria Labels**
- Always provide descriptive aria labels
- Good: `"Settings Navigation"`, `"Access Control Navigation"`
- Bad: `"Navigation"`, `"Menu"`

### 5. **Consistent Placement**
- Place SubNav directly under the page header/breadcrumb
- Use the same positioning across all pages
- Example structure:
  ```tsx
  <>
    <LinearBreadcrumb />  {/* Top bar */}
    <SubNav />            {/* Directly below */}
    <IQPanelView>         {/* Main content */}
      {/* Page content */}
    </IQPanelView>
  </>
  ```

## Creating New Preconfigured SubNavs

When creating a new preconfigured SubNav (like `AccessControlSubNav`):

1. **Define the tabs** as a constant array
2. **Create a wrapper component** that uses `SubNav`
3. **Handle slug/path prefixing** if needed
4. **Set appropriate aria label**
5. **Export from design-system**

```tsx
// packages/design-system/components/PageHeader/MyFeatureSubNav.tsx
import { SubNav, type SubNavTab } from './SubNav';

const MY_FEATURE_TABS: SubNavTab[] = [
  // Define tabs
];

export const MyFeatureSubNav = ({ slug, currentPath, onNavigate }) => {
  const tabsWithSlug = MY_FEATURE_TABS.map(tab => ({
    ...tab,
    href: `/${slug}${tab.href}`
  }));

  return (
    <SubNav
      tabs={tabsWithSlug}
      currentPath={currentPath}
      onNavigate={onNavigate}
      ariaLabel="My Feature Navigation"
    />
  );
};
```

## Styling

SubNav uses Tailwind classes and follows the Linear design system:

- **Border**: `border-b border-border/60`
- **Spacing**: `px-6` for container, `px-3 py-2.5` for tabs
- **Colors**: 
  - Active: `text-foreground`
  - Inactive: `text-muted-foreground`
  - Hover: `hover:text-foreground`
  - Active indicator: `bg-primary`
- **Transitions**: All color changes are smooth

### Custom Styling

You can add custom classes via the `className` prop:

```tsx
<SubNav 
  tabs={tabs}
  className="bg-muted/50" // Custom background
/>
```

## Accessibility

SubNav is fully accessible:

- ✅ **Keyboard navigation**: Tab key to navigate between tabs
- ✅ **Screen readers**: Proper ARIA labels and `aria-current` attributes
- ✅ **Focus indicators**: Clear focus outlines
- ✅ **Semantic HTML**: Uses `<nav>` and `<button>` elements

## Examples in Codebase

### Access Control Navigation
- `apps/admin/app/[slug]/roles/views/RolesListView.tsx`
- `apps/admin/app/[slug]/business-roles/views/BusinessRolesIQView.tsx`
- `apps/admin/app/[slug]/role-mappings/views/RoleMappingsIQView.tsx`

### Playbook Navigation
- `packages/design-system/components/PageHeader/PlaybookSubNav.tsx`
- `apps/admin/app/[slug]/finance/capex/page.tsx`

## Testing

When testing components with SubNav:

```tsx
import { render, screen, fireEvent } from '@testing/library/react';
import { SubNav } from '@synteraiq/design-system';

test('navigates on tab click', () => {
  const onNavigate = jest.fn();
  const tabs = [
    { key: 'tab1', label: 'Tab 1', href: '/tab1' },
  ];

  render(<SubNav tabs={tabs} onNavigate={onNavigate} />);
  
  fireEvent.click(screen.getByText('Tab 1'));
  expect(onNavigate).toHaveBeenCalledWith('/tab1');
});
```

## Summary

**SubNav** is the standard way to create horizontal tab navigation across the entire platform. It ensures:

- ✅ Consistent Linear-style design
- ✅ Reusable across any section
- ✅ Framework-agnostic implementation
- ✅ Accessible and keyboard-friendly
- ✅ Easy to extend and customize

**When to use SubNav:**
- Section navigation (Settings, Admin, Projects)
- Category navigation (different types of content)
- Step navigation (multi-step processes)

**When not to use SubNav:**
- Primary navigation (use LeftNav instead)
- Dropdown menus (use DropdownMenu)
- Single-page sections (no navigation needed)

