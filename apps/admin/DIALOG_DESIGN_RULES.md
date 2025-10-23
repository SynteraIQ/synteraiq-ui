# Dialog Design Rules - Linear Style

## 🎯 Purpose
This document defines mandatory design patterns for dialogs to ensure consistency with Linear's design system.

---

## ✅ Required Patterns

### 1. Dialog Structure

```tsx
<Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent className="sm:max-w-[600px]">
    <DialogHeader className="pb-4 border-b">
      <DialogTitle className="text-base font-semibold flex items-center gap-2">
        <Icon className="h-4 w-4" />
        Title
      </DialogTitle>
      <DialogDescription>
        Brief description
      </DialogDescription>
    </DialogHeader>

    {/* Content with proper spacing */}
    <div className="space-y-4 pt-4">
      {/* Your content */}
    </div>

    <DialogFooter className="pt-4 border-t">
      <Button variant="outline" onClick={onClose}>Cancel</Button>
      <Button onClick={handleAction}>Action</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### 2. Size Classes (MANDATORY)

| Dialog Type | Max Width | Use Case |
|------------|-----------|----------|
| Small | `sm:max-w-[400px]` | Simple forms (1-3 fields) |
| Medium | `sm:max-w-[500px]` | Standard forms (4-6 fields) |
| Large | `sm:max-w-[600px]` | Complex forms with sections |
| Extra Large | `sm:max-w-[800px]` | Multi-step wizards, tables |

**❌ NEVER use:**
- `sm:max-w-xl`, `sm:max-w-2xl`, `sm:max-w-4xl`
- Arbitrary sizes like `max-w-[750px]`

### 3. Spacing Rules

```tsx
// Header
className="pb-4 border-b"  // Dialog header separator

// Content
className="space-y-4 pt-4"  // Content spacing

// Footer
className="pt-4 border-t"  // Footer separator

// Form fields
className="space-y-1.5"  // Between label and input
```

### 4. Typography

```tsx
// Dialog Title
className="text-base font-semibold"  // NOT text-lg or text-xl

// Dialog Description
className="text-sm text-muted-foreground"  // Standard description

// Field Labels
className="text-xs font-medium text-muted-foreground uppercase tracking-wide"

// Field Values
className="text-sm"  // Input fields, text areas
```

### 5. Form Fields

```tsx
<div className="space-y-1.5">
  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
    Field Name
  </label>
  <Input
    className="h-9 text-sm"
    placeholder="Placeholder..."
  />
</div>
```

### 6. Buttons

```tsx
// Standard button height
className="h-9 text-sm"

// Button group spacing
<DialogFooter>
  <Button variant="outline" className="h-9 text-sm">Cancel</Button>
  <Button className="h-9 text-sm">Submit</Button>
</DialogFooter>
```

### 7. Data Tables in Dialogs

```tsx
// Use LinearTable with proper height constraint
<div className="flex-1 overflow-hidden">
  <LinearTable
    data={items}
    columns={columns}
    searchFields={['name']}
    itemName="items"
  />
</div>
```

---

## ❌ Common Mistakes to Avoid

### 1. Size Violations
```tsx
❌ <DialogContent className="sm:max-w-4xl">
✅ <DialogContent className="sm:max-w-[800px]">

❌ <DialogContent className="max-w-screen-lg">
✅ <DialogContent className="sm:max-w-[600px]">
```

### 2. Spacing Violations
```tsx
❌ <div className="p-6">
✅ <div className="space-y-4 pt-4">

❌ <DialogHeader className="mb-4">
✅ <DialogHeader className="pb-4 border-b">
```

### 3. Typography Violations
```tsx
❌ <DialogTitle className="text-xl font-bold">
✅ <DialogTitle className="text-base font-semibold">

❌ <Input className="h-10" />
✅ <Input className="h-9 text-sm" />
```

### 4. API Call Violations
```tsx
❌ // API calls directly in component
const fetchData = async () => {
  const response = await fetch(...)
}

✅ // Use React Query hooks
const { data } = useFetchData();
```

---

## 🔍 Pre-commit Checklist

Before committing a dialog component, verify:

- [ ] Dialog size uses one of the 4 approved classes
- [ ] Header has `pb-4 border-b`
- [ ] Content has `space-y-4 pt-4`
- [ ] Footer has `pt-4 border-t`
- [ ] Title is `text-base font-semibold`
- [ ] All inputs are `h-9 text-sm`
- [ ] All buttons are `h-9 text-sm`
- [ ] Labels are `text-xs font-medium text-muted-foreground uppercase tracking-wide`
- [ ] No direct API calls (use React Query hooks)
- [ ] Uses `LinearTable` for data lists

---

## 📚 Examples

### Good Example: Simple Form Dialog

```tsx
<Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent className="sm:max-w-[500px]">
    <DialogHeader className="pb-4 border-b">
      <DialogTitle className="text-base font-semibold">Create Item</DialogTitle>
    </DialogHeader>
    
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Name
        </label>
        <Input className="h-9 text-sm" />
      </div>
      
      <DialogFooter className="pt-4 border-t">
        <Button variant="outline" className="h-9 text-sm">Cancel</Button>
        <Button type="submit" className="h-9 text-sm">Create</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
```

### Good Example: Dialog with Table

```tsx
<Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent className="sm:max-w-[800px] max-h-[80vh] flex flex-col">
    <DialogHeader className="pb-4 border-b">
      <DialogTitle className="text-base font-semibold">Manage Items</DialogTitle>
    </DialogHeader>
    
    <div className="flex-1 overflow-hidden pt-4">
      <LinearTable
        data={items}
        columns={columns}
        searchFields={['name']}
        itemName="items"
      />
    </div>
    
    <DialogFooter className="pt-4 border-t">
      <Button variant="outline" className="h-9 text-sm">Close</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 🚨 Enforcement

This document is enforced through:
1. **Manual code review** - Check against this guide
2. **ESLint rules** - Automated checks (future)
3. **Pre-commit hooks** - Prevent violations (future)
4. **AI assistant** - `.cursorrules` enforcement

When creating a new dialog, always reference this document first.

