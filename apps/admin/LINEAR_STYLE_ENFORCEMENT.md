# Linear Style Enforcement System

## 🎯 Overview

This document describes our 4-layer enforcement system to ensure all UI components follow Linear's design system consistently.

---

## 📋 The 4 Layers of Enforcement

### Layer 1: Documentation
**Purpose**: Educate developers on the correct patterns

**Files**:
- `DESIGN_RULES.md` - List page patterns
- `DIALOG_DESIGN_RULES.md` - Dialog patterns
- `TEMPLATES/LIST_PAGE_TEMPLATE.tsx` - List page template
- `TEMPLATES/DIALOG_TEMPLATE.tsx` - Dialog template

**Action**: Read before creating any new UI component

---

### Layer 2: AI Assistant (Cursor Rules)
**Purpose**: Prevent violations during development

**File**: `.cursorrules`

**What it enforces**:
- Dialog size violations (e.g., `sm:max-w-4xl`)
- Missing borders on headers/footers
- Wrong typography sizes
- Direct API calls in components
- Custom tables instead of LinearTable
- Manual padding in IQPanelView

**How it works**: 
- AI assistant warns you in real-time
- Suggests correct patterns
- References documentation

**Action**: Let Cursor guide you while coding

---

### Layer 3: Automated Checks (Pre-commit)
**Purpose**: Catch violations before code reaches the repo

**Script**: `scripts/check-linear-style.js`

**What it checks**:
- ❌ Invalid dialog sizes (`sm:max-w-xl`, `sm:max-w-2xl`, etc.)
- ❌ Missing dialog borders (`pb-4 border-b`, `pt-4 border-t`)
- ❌ Wrong title sizes (`text-lg`, `text-xl` instead of `text-base`)
- ❌ Wrong component heights (`h-10` instead of `h-9`)
- ❌ Direct fetch calls instead of React Query hooks
- ❌ Custom `<table>` instead of `LinearTable`
- ❌ `PageHeader` usage in list pages
- ⚠️ Manual padding in IQPanelView children

**Usage**:
```bash
# Check for violations
npm run check:linear-style

# Run in CI/CD
node scripts/check-linear-style.js
```

**Integration**: 
- Run manually before committing
- Add to pre-commit hook (optional)
- Run in CI/CD pipeline

---

### Layer 4: Code Review
**Purpose**: Human verification of design quality

**Checklist for reviewers**:

#### Dialog Reviews
- [ ] Uses approved size: `400px`, `500px`, `600px`, or `800px`
- [ ] Header has `pb-4 border-b`
- [ ] Content has `space-y-4 pt-4`
- [ ] Footer has `pt-4 border-t`
- [ ] Title is `text-base font-semibold`
- [ ] All buttons are `h-9 text-sm`
- [ ] All inputs/selects are `h-9 text-sm`
- [ ] Labels are `text-xs font-medium text-muted-foreground uppercase tracking-wide`
- [ ] Uses React Query hooks (no direct fetch)
- [ ] Hooks are in `src/features/*/api/`

#### List Page Reviews
- [ ] Uses `LinearTable` component
- [ ] No custom `<table>` elements
- [ ] No `PageHeader` component
- [ ] No manual padding in IQPanelView child
- [ ] Uses `quickActions` for toolbar buttons
- [ ] Follows template structure

---

## 🚀 Quick Start Guide

### For New Dialogs

1. **Read the docs**
   ```bash
   open apps/admin/DIALOG_DESIGN_RULES.md
   ```

2. **Copy the template**
   ```bash
   cp apps/admin/TEMPLATES/DIALOG_TEMPLATE.tsx \
      apps/admin/app/[slug]/your-feature/views/YourDialog.tsx
   ```

3. **Develop with AI guidance**
   - Cursor will warn you about violations
   - Follow the suggestions

4. **Check before committing**
   ```bash
   node scripts/check-linear-style.js
   ```

5. **Fix any violations**
   - Review error messages
   - Refer to documentation
   - Update code

### For New List Pages

1. **Read the docs**
   ```bash
   open apps/admin/DESIGN_RULES.md
   ```

2. **Copy the template**
   ```bash
   cp apps/admin/TEMPLATES/LIST_PAGE_TEMPLATE.tsx \
      apps/admin/app/[slug]/your-feature/views/YourListView.tsx
   ```

3. **Follow the same workflow as dialogs**

---

## 🔧 Configuration

### Add to Pre-commit Hook

Create `.husky/pre-commit`:
```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Type check
npm run type-check

# Linear style check
node apps/admin/scripts/check-linear-style.js

# If checks pass, allow commit
```

### Add to package.json

```json
{
  "scripts": {
    "check:linear-style": "node scripts/check-linear-style.js",
    "pre-commit": "npm run type-check && npm run check:linear-style"
  }
}
```

### Add to CI/CD Pipeline

```yaml
# .github/workflows/check.yml
- name: Check Linear Style
  run: |
    cd apps/admin
    node scripts/check-linear-style.js
```

---

## 📊 Enforcement Statistics

### Current Coverage

| Component Type | Checked | Enforced | Auto-fixed |
|----------------|---------|----------|------------|
| Dialog sizes | ✅ | ✅ | ❌ |
| Dialog borders | ✅ | ✅ | ❌ |
| Typography | ✅ | ✅ | ❌ |
| Button heights | ✅ | ✅ | ❌ |
| Input heights | ✅ | ✅ | ❌ |
| API patterns | ✅ | ⚠️ | ❌ |
| Table usage | ✅ | ✅ | ❌ |
| Padding rules | ✅ | ⚠️ | ❌ |

**Legend**:
- ✅ Fully enforced (blocks commits)
- ⚠️ Warning only (allows commits)
- ❌ Not implemented yet

---

## 🎓 Training Materials

### For New Developers

**Day 1**: Read documentation
- `DESIGN_RULES.md`
- `DIALOG_DESIGN_RULES.md`
- Browse templates

**Day 2**: Copy and modify templates
- Create a test dialog using the template
- Create a test list page using the template
- Get familiar with the patterns

**Day 3**: Real work with guidance
- Start actual feature development
- Let AI assistant guide you
- Ask questions when patterns are unclear

### For Code Reviewers

**Required reading**:
- `DESIGN_RULES.md`
- `DIALOG_DESIGN_RULES.md`
- This document

**Review process**:
1. Check automated results first
2. Verify visual consistency
3. Test responsive behavior
4. Ensure accessibility

---

## 🐛 Troubleshooting

### "Why is my dialog failing checks?"

**Common issues**:
1. Using `sm:max-w-xl` instead of `sm:max-w-[600px]`
2. Forgetting borders: `pb-4 border-b` and `pt-4 border-t`
3. Using `h-10` instead of `h-9` for buttons/inputs
4. Using `text-lg` instead of `text-base font-semibold` for title

**Solution**: Follow the exact pattern from `DIALOG_TEMPLATE.tsx`

### "Can I skip these rules for a special case?"

**Short answer**: No.

**Long answer**: Consistency is more important than individual preferences. If you think a rule should change:
1. Discuss with the team
2. Update documentation
3. Update templates
4. Update all existing components
5. Update enforcement scripts

### "The checker is giving false positives"

**Report it**:
1. Document the case
2. Update `scripts/check-linear-style.js`
3. Add exception pattern if needed
4. Update documentation

---

## 📈 Future Enhancements

### Planned Features

1. **Auto-fix capability**
   - Automatically fix common violations
   - Use: `node scripts/check-linear-style.js --fix`

2. **VSCode Extension**
   - Real-time violations in editor
   - Quick fixes with one click

3. **Visual regression testing**
   - Screenshot comparison
   - Detect visual inconsistencies

4. **Metrics dashboard**
   - Track compliance over time
   - Identify problem areas

---

## 📞 Support

**Questions?**
- Check documentation first
- Ask in team chat
- Create an issue

**Found a bug in the checker?**
- File an issue with example code
- Include expected vs. actual behavior

**Want to contribute?**
- Improve documentation
- Add new rules to the checker
- Create additional templates

---

## ✨ Success Metrics

**Goals**:
- 100% of new components follow Linear style
- Zero design inconsistencies in code reviews
- Faster development with templates
- Better user experience with consistent UI

**Current status**: ✅ Enforcement system active

---

*Last updated: 2025-10-23*
