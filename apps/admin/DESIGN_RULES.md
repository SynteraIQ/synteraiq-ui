# 🎨 Linear-Style Design Rules

**Last Updated:** October 2025  
**Status:** MANDATORY for all new pages

---

## 📜 Core Principles

1. **Simplicity First** - Less is more
2. **Consistency Enforced** - Design system handles styling
3. **No Duplication** - Breadcrumb shows context, don't repeat in page
4. **Component-First** - Use design system components, don't reinvent

---

## ✅ List Pages: The Right Way

### Template Location
```
apps/admin/TEMPLATES/LIST_PAGE_TEMPLATE.tsx
```

### Structure (MUST FOLLOW)

```tsx
<IQPanelView quickActions={...}>
  <LinearTable 
    data={items}
    columns={columns}
    searchFields={['field1', 'field2']}
    renderRowActions={...}
  />
</IQPanelView>
```

### ❌ NEVER Do This

```tsx
// ❌ NO PageHeader - breadcrumb already shows context
<PageHeader title="Users" />

// ❌ NO manual padding - IQPanelView handles it
<div className="px-6 py-4">

// ❌ NO custom tables - use LinearTable
<table>...</table>

// ❌ NO fixed column widths - let it auto-size
columns: [{ key: 'name', width: '200px' }]

// ❌ NO duplicate search bars - LinearTable has built-in search
<Input placeholder="Search..." />
```

### ✅ ALWAYS Do This

```tsx
// ✅ Use IQPanelView directly
<IQPanelView>

// ✅ Use LinearTable for all lists
<LinearTable data={...} columns={...} />

// ✅ Let columns auto-size
columns: [{ key: 'name', label: 'Name', render: ... }]

// ✅ Use built-in search
searchFields={['name', 'email']}

// ✅ Use renderRowActions for actions
renderRowActions={(item) => <Button>...</Button>}
```

---

## 🎯 Quick Checklist

Before submitting a PR with a new list page:

- [ ] Used `LIST_PAGE_TEMPLATE.tsx` as starting point
- [ ] NO `PageHeader` component used
- [ ] NO manual `px-6 py-4` padding added
- [ ] Used `LinearTable` component
- [ ] NO fixed column widths (`width: '200px'`)
- [ ] Used built-in search (no custom search bar)
- [ ] Actions use `renderRowActions` prop
- [ ] Ran `npm run type-check` before committing

---

## 📚 Examples of Correct Implementation

### Good Examples (Copy These!)
- ✅ `apps/admin/app/[slug]/users/views/UsersIQView.tsx`
- ✅ `apps/admin/app/[slug]/workspaces/views/WorkspacesListView.tsx`
- ✅ `apps/admin/app/[slug]/departments/views/DepartmentsIQView.tsx`

### Bad Examples (Don't Copy These!)
- ❌ Any page with `PageHeader`
- ❌ Any page with manual padding wrappers
- ❌ Any page with custom `<table>` elements

---

## 🚨 Why These Rules Exist

1. **Consistency** - All pages look and feel the same
2. **Maintainability** - One place to update design (design system)
3. **Speed** - Copy template, faster than building from scratch
4. **Quality** - Enforced best practices, fewer bugs
5. **Scale** - New developers can't break the design

---

## 🔧 Component Reference

### IQPanelView
```tsx
<IQPanelView 
  inputPlaceholder="Ask about..."
  quickActions={quickActions}
  sidebarTabs={sidebarTabs} // optional
>
  {children}
</IQPanelView>
```

**Automatically provides:**
- `px-6 py-4` padding
- `space-y-3` vertical spacing
- Integration with AI chat
- Sidebar management

### LinearTable
```tsx
<LinearTable<T>
  data={items}
  columns={columns}
  searchFields={['field1', 'field2']}
  searchPlaceholder="Search..."
  itemName="items"
  onRowClick={handleClick}
  selectedItem={selectedItem}
  getItemId={(item) => item.id}
  renderRowActions={(item) => ...}
/>
```

**Built-in features:**
- Search across specified fields
- Auto-sizing columns
- Row selection
- Hover states
- Action buttons
- Responsive design

---

## 💡 Pro Tips

1. **Copy the template** - Don't start from scratch
2. **Check examples** - Look at Users/Workspaces pages
3. **Test visually** - Should look identical to other list pages
4. **Ask if unsure** - Better to ask than break consistency

---

## 🙋 Questions?

If you're unsure about any design decision:
1. Check this document first
2. Look at the template
3. Check example implementations
4. Ask in #engineering Slack channel

**Remember:** We're building a design system, not a collection of pages. Consistency is key! 🎯

