# Linear Design System - Complete Guide

## ⚠️ MANDATORY USAGE

**ALL pages and components MUST use `linearTokens` from `@synteraiq/design-system`.**

**NO hardcoded classes allowed.**

```tsx
import { linearTokens } from '@synteraiq/design-system';
```

---

## 1. Navigation

### LeftNav (Sidebar)

```tsx
// Container
<div className={linearTokens.nav.leftNav.container}>

// Header
<div className={linearTokens.nav.leftNav.header.container}>
  <h1 className={linearTokens.nav.leftNav.header.logo}>SynterAIQ</h1>
</div>

// Nav item (inactive)
<div className={`${linearTokens.nav.leftNav.item.container} ${linearTokens.nav.leftNav.item.inactive}`}>
  <Home className={linearTokens.nav.leftNav.item.icon} />
  <span className={linearTokens.nav.leftNav.item.label}>Dashboard</span>
</div>

// Nav item (active)
<div className={`${linearTokens.nav.leftNav.item.container} ${linearTokens.nav.leftNav.item.active}`}>
  <Users className={linearTokens.nav.leftNav.item.icon} />
  <span className={linearTokens.nav.leftNav.item.label}>Users</span>
</div>

// Section header
<div className={linearTokens.nav.leftNav.section.header}>PLAYBOOKS</div>
```

### TopBar

```tsx
<div className={linearTokens.nav.topBar.container}>
  <div className={linearTokens.nav.topBar.left.container}>
    <h1 className={linearTokens.nav.topBar.left.title}>Departments</h1>
  </div>
</div>
```

---

## 2. Tables & Lists

### Columns

```tsx
const columns: Column<T>[] = [
  // Primary column (name/title)
  {
    key: 'name',
    label: 'Department',
    width: linearTokens.table.widths.primary,
    render: (item) => (
      <div className={linearTokens.table.column.iconText.container}>
        <div className={linearTokens.table.column.iconText.iconWrapper}>
          <Building2 className={linearTokens.table.column.iconText.icon} />
        </div>
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{item.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>{item.code}</p>
        </div>
      </div>
    )
  },
  
  // Secondary text column
  {
    key: 'parent',
    label: 'Parent',
    width: linearTokens.table.widths.secondary,
    render: (item) => {
      if (!item.parent_id) {
        return <span className={linearTokens.table.column.text.empty}>Top level</span>;
      }
      return <div className={linearTokens.table.column.text.primary}>{item.parent_name}</div>;
    }
  },
  
  // Actions (always last)
  {
    key: 'actions',
    label: '',
    width: linearTokens.table.widths.actions,
    className: 'text-right',
    render: (item) => (
      <div className={linearTokens.table.actions.container}>
        <Button variant="ghost" size="sm" className={linearTokens.table.actions.button}>
          <Edit2 className={linearTokens.table.actions.icon} />
        </Button>
        <Button variant="ghost" size="sm" className={linearTokens.table.actions.deleteButton}>
          <Trash2 className={linearTokens.table.actions.icon} />
        </Button>
      </div>
    )
  }
];
```

### Page Header with Add Button

```tsx
<PageHeader
  title="Departments"
  actions={
    <Button 
      size="sm" 
      className={linearTokens.button.primary.default}
    >
      <PlusIcon className={linearTokens.button.primary.icon} />
      Add Department
    </Button>
  }
/>
```

---

## 3. Forms & Dialogs

```tsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className={linearTokens.dialog.content}>
    <DialogHeader className={linearTokens.dialog.header}>
      <DialogTitle className={linearTokens.dialog.title}>
        Create department
      </DialogTitle>
    </DialogHeader>
    
    <form className={linearTokens.dialog.form}>
      <div className={linearTokens.dialog.field.container}>
        <label className={linearTokens.dialog.field.label}>NAME</label>
        <Input className={linearTokens.dialog.field.input} />
      </div>
      
      <div className={linearTokens.dialog.field.container}>
        <label className={linearTokens.dialog.field.label}>DESCRIPTION</label>
        <TextArea className={linearTokens.dialog.field.textarea} rows={2} />
      </div>
      
      <DialogFooter className={linearTokens.dialog.footer}>
        <Button variant="ghost" className={linearTokens.dialog.cancelButton}>
          Cancel
        </Button>
        <Button className={linearTokens.dialog.submitButton}>
          Create
        </Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
```

---

## 4. Insights & Dashboards

### Metric Cards

```tsx
<div className="grid gap-3 grid-cols-1 md:grid-cols-4">
  <div className={linearTokens.insights.metricCard.container}>
    <div className={linearTokens.insights.metricCard.content}>
      <div className={linearTokens.insights.metricCard.text.container}>
        <p className={linearTokens.insights.metricCard.text.label}>COMPLETED</p>
        <p className={linearTokens.insights.metricCard.text.value}>23</p>
      </div>
      <CheckCircle className="h-8 w-8 text-emerald-500/20" />
    </div>
  </div>
</div>
```

### Playbook Cards

```tsx
const colors = getPlaybookColors('capex');

<div className="grid gap-3 grid-cols-1 md:grid-cols-3">
  <div 
    className={linearTokens.insights.playbookCard.container}
    style={{ borderColor: `${colors.hex}40` }}
  >
    <div className={linearTokens.insights.playbookCard.header.container}>
      <div 
        className={linearTokens.insights.playbookCard.header.iconWrapper}
        style={{ backgroundColor: `${colors.hex}15` }}
      >
        <span style={{ color: colors.hex }}>
          <PlaybookIcon name="trending-up" className={linearTokens.insights.playbookCard.header.icon} />
        </span>
      </div>
      <h3 className={linearTokens.insights.playbookCard.header.title}>AI CapEx Assistant</h3>
      <ArrowUpRight className={linearTokens.insights.playbookCard.header.arrowIcon} />
    </div>
  </div>
</div>
```

---

## 5. Typography

```tsx
// Page title
<h1 className={linearTokens.text.pageTitle}>Welcome, User</h1>
<p className={linearTokens.text.pageSubtitle}>Manage your account</p>

// Section header
<h2 className={linearTokens.text.sectionHeader}>PLAYBOOKS</h2>

// Labels
<label className={linearTokens.text.label.default}>NAME</label>

// Empty states
<span className={linearTokens.text.placeholder}>No data</span>
```

---

## Reference Implementations

### ✅ Completed (Use as Templates)

1. **Departments List** - Perfect table implementation
2. **Account Landing** - Perfect insights implementation
3. **Users List** - Table with avatars
4. **Roles List** - Table with icons

### 🔄 To Be Updated

1. Organizations/Workspaces
2. CapEx Insights
3. Approvals Insights
4. LeftNav component
5. TopBar component

---

## Quick Start for New Pages

### List Page Template

```tsx
import { linearTokens } from '@synteraiq/design-system';

const columns = [
  {
    key: 'name',
    label: 'Name',
    width: linearTokens.table.widths.primary,
    render: (item) => (
      <div className={linearTokens.table.column.iconText.container}>
        {/* Icon + text */}
      </div>
    )
  },
  {
    key: 'actions',
    label: '',
    width: linearTokens.table.widths.actions,
    render: (item) => (
      <div className={linearTokens.table.actions.container}>
        {/* Edit/Delete buttons */}
      </div>
    )
  }
];
```

### Insights Page Template

```tsx
import { linearTokens, getPlaybookColors } from '@synteraiq/design-system';

<div className={linearTokens.insights.container}>
  <h2 className={linearTokens.insights.section.header}>KEY METRICS</h2>
  
  <div className="grid gap-3 grid-cols-1 md:grid-cols-4">
    <div className={linearTokens.insights.metricCard.container}>
      {/* Metric card */}
    </div>
  </div>
</div>
```

---

## Before Committing

Run this checklist:

- [ ] Imported `linearTokens`
- [ ] All classes use tokens (no hardcoded values)
- [ ] Colors from `getPlaybookColors()` or theme
- [ ] Widths from `linearTokens.table.widths.*`
- [ ] Typography from `linearTokens.text.*`
- [ ] Spacing from `linearTokens.spacing.*`
- [ ] Run: `grep "text-sm text-foreground/80" <your-file>` → should be 0 results

---

## The Promise

**With this system:**
- ✅ Every list page looks identical
- ✅ Every insights page looks identical  
- ✅ Every dialog looks identical
- ✅ Every navigation component looks identical
- ✅ Update once in tokens, change everywhere
- ✅ New developers can't make inconsistent UIs

**One token system. One design language. Perfect consistency.**

