# Linear-Style DataTable Design Guide

This guide explains how to apply the Linear-style design system to list pages across the application.

## Philosophy

The Linear-style design is:
- **Clean & Minimal** - Remove unnecessary visual noise
- **Hover-based Actions** - Hide actions until needed
- **Subtle Colors** - Use muted colors and opacity
- **Consistent Spacing** - Tight, compact layouts
- **Professional** - Modern, polished appearance

## Quick Start

```tsx
import { linearTableStyles } from '@synteraiq/design-system';

// Use the pre-defined style tokens
<div className={linearTableStyles.column.iconText.container}>
  {/* Your content */}
</div>
```

## Key Patterns

### 1. Icon + Text Column (e.g., Name)

```tsx
<div className={linearTableStyles.column.iconText.container}>
  <div className={linearTableStyles.column.iconText.iconWrapper}>
    <Building2 className={linearTableStyles.column.iconText.icon} />
  </div>
  <div className={linearTableStyles.column.iconText.textContainer}>
    <p className={linearTableStyles.column.iconText.primary}>IT Department</p>
    <p className={linearTableStyles.column.iconText.secondary}>IT-OPS</p>
  </div>
</div>
```

**Result:** Small muted icon in a subtle square, with primary and secondary text.

### 2. Simple Text Column

```tsx
// With value
<div className={linearTableStyles.column.text.primary}>
  Parent Department Name
</div>

// Empty placeholder (helpful, italic, muted)
<span className={linearTableStyles.column.text.empty}>Top level</span>
<span className={linearTableStyles.column.text.empty}>Account level</span>
<span className={linearTableStyles.column.text.empty}>Not assigned</span>
```

**Result:** Clean text or helpful italic placeholder that explains the empty state.

### 3. Actions (Show on Hover)

```tsx
const renderActions = (item) => (
  <div className={linearTableStyles.actions.container}>
    <Button 
      variant="ghost" 
      size="sm"
      className={linearTableStyles.actions.button}
    >
      <Edit2 className={linearTableStyles.actions.icon} />
    </Button>
    <Button 
      variant="ghost" 
      size="sm"
      className={linearTableStyles.actions.deleteButton}
    >
      <Trash2 className={linearTableStyles.actions.deleteIcon} />
    </Button>
  </div>
);
```

**Result:** Actions fade in on row hover, right-aligned.

### 4. Search Bar

```tsx
<div className={linearTableStyles.search.container}>
  <div className={linearTableStyles.search.wrapper}>
    <Search className={linearTableStyles.search.icon} />
    <Input
      placeholder={linearTableStyles.search.placeholder}
      className={linearTableStyles.search.input}
    />
  </div>
</div>
```

**Result:** Compact, subtle search bar with muted icon.

### 5. Dialog/Form (Linear-style)

```tsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className={linearTableStyles.dialog.content}>
    <DialogHeader className={linearTableStyles.dialog.header}>
      <DialogTitle className={linearTableStyles.dialog.title}>Create department</DialogTitle>
    </DialogHeader>
    <form onSubmit={handleSubmit} className={linearTableStyles.dialog.form}>
      <div className={linearTableStyles.dialog.field.container}>
        <label className={linearTableStyles.dialog.field.label}>Name</label>
        <Input className={linearTableStyles.dialog.field.input} />
      </div>
      <div className={linearTableStyles.dialog.field.container}>
        <label className={linearTableStyles.dialog.field.label}>Description</label>
        <TextArea className={linearTableStyles.dialog.field.textarea} />
      </div>
      <DialogFooter className={linearTableStyles.dialog.footer}>
        <Button variant="ghost" className={linearTableStyles.dialog.cancelButton}>
          Cancel
        </Button>
        <Button type="submit" className={linearTableStyles.dialog.submitButton}>
          Create
        </Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
```

**Result:** Clean dialog with uppercase labels, compact inputs, border-separated header.

## Column Widths

Use these recommended widths for consistency:

```tsx
const columns = [
  {
    key: 'name',
    label: 'Department',
    width: linearTableStyles.columnWidths.primary, // 'auto' - takes remaining space
  },
  {
    key: 'parent',
    label: 'Parent',
    width: linearTableStyles.columnWidths.secondary, // '200px'
  },
  {
    key: 'organization',
    label: 'Organization',
    width: linearTableStyles.columnWidths.secondary, // '200px'
  },
  {
    key: 'actions',
    label: '',
    width: linearTableStyles.columnWidths.actions, // '80px'
    className: 'text-right',
  }
];
```

## Checklist for Converting a List Page

- [ ] **Remove Status column** (unless essential)
- [ ] **Simplify columns** to 3-4 essential ones
- [ ] **Set proper column widths** (primary: auto, secondary: 200px, actions: 80px)
- [ ] **Use icon + text pattern** for primary column
- [ ] **Replace badges with simple text** where possible
- [ ] **Add hover-based actions** at the end (empty label, `opacity-0 group-hover:opacity-100`)
- [ ] **Use helpful placeholders** for empty values (italic, muted) instead of "—" or badges
- [ ] **Remove search bar** (use AI chat instead)
- [ ] **Muted icon colors** (text-muted-foreground)
- [ ] **Subtle text opacity** (text-foreground/80)

## Before & After Example

### Before (Old Style)
```tsx
// ❌ Too colorful, always-visible actions, status badges
<div className="flex items-center gap-3">
  <div className="p-1.5 rounded bg-emerald-50">
    <Icon className="h-3.5 w-3.5 text-emerald-600" />
  </div>
  <div>{name}</div>
</div>
{status && <Badge variant="success">Active</Badge>}
<Button className="h-8 w-8">...</Button>
```

### After (Linear Style)
```tsx
// ✅ Muted colors, hover actions, no status
<div className={linearTableStyles.column.iconText.container}>
  <div className={linearTableStyles.column.iconText.iconWrapper}>
    <Icon className={linearTableStyles.column.iconText.icon} />
  </div>
  <div>{name}</div>
</div>
<div className={linearTableStyles.actions.container}>
  <Button className={linearTableStyles.actions.button}>...</Button>
</div>
```

## Pages to Convert

Priority order:
1. ✅ Departments (Done - reference implementation)
2. [ ] Users
3. [ ] Roles  
4. [ ] Organizations/Workspaces
5. [ ] CapEx Proposals
6. [ ] Approvals
7. [ ] Projects

## Tips

- **Test hover states** - Make sure actions appear smoothly
- **Check empty states** - Use "—" consistently
- **Verify alignment** - Actions should be right-aligned
- **Mobile considerations** - Actions should be visible on mobile
- **Accessibility** - Ensure actions are keyboard accessible

## Support

For questions or improvements to this design system:
- Reference: `/apps/admin/app/[slug]/account/departments/views/DepartmentsIQView.tsx`
- Design tokens: `/packages/design-system/components/DataTable/linear-styles.ts`

