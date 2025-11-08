# Dialog Cleanup Best Practices

## Overview

This folder contains comprehensive documentation for preventing and fixing dialog state cleanup issues that cause UI unresponsiveness.

## 📚 Documentation

| Document | Purpose | Audience |
|----------|---------|----------|
| [PREVENTION_GUIDE.md](./PREVENTION_GUIDE.md) | How to prevent dialog issues while coding | All Developers |
| [QUICK_INSTALL.md](./QUICK_INSTALL.md) | 5-minute setup guide for prevention tools | All Developers |
| [FIX_GUIDE.md](./FIX_GUIDE.md) | How to fix existing dialog issues | All Developers |
| [CODE_REVIEW_CHECKLIST.md](./CODE_REVIEW_CHECKLIST.md) | Checklist for reviewing dialog-related PRs | Code Reviewers |
| [PREVENTION_STRATEGY.md](./PREVENTION_STRATEGY.md) | Complete prevention strategy and architecture | Tech Leads |
| [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) | Summary of completed fixes (8 pages, 13 dialogs) | All Team |

## 🛠️ Implementation Files

| File | Location | Purpose |
|------|----------|---------|
| `useDialogState.ts` | `apps/admin/src/shared/hooks/useDialogState.ts` | Reusable hook with auto-cleanup |
| `dialog-safe.ts` | `apps/admin/src/shared/types/dialog-safe.ts` | TypeScript helpers for type-safe cleanup |
| Pre-commit hook | `tools/git-hooks/pre-commit-dialog-check.sh` | Git hook to block bad patterns |
| VS Code snippets | `tools/vscode/dialog-snippets.code-snippets` | Code snippets for faster development |
| ESLint rule | `tools/eslint/no-direct-dialog-setstate.js` | ESLint rule for real-time feedback |

## 🚀 Quick Start

### For New Developers

1. Read [PREVENTION_GUIDE.md](./PREVENTION_GUIDE.md)
2. Follow [QUICK_INSTALL.md](./QUICK_INSTALL.md) (5 min setup)
3. Use `useDialogState` hook for all new dialogs

### For Code Reviewers

1. Use [CODE_REVIEW_CHECKLIST.md](./CODE_REVIEW_CHECKLIST.md) when reviewing PRs with dialogs
2. Ensure all dialogs have proper cleanup handlers

### For Tech Leads

1. Review [PREVENTION_STRATEGY.md](./PREVENTION_STRATEGY.md) for complete architecture
2. Check [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) for status

## 🐛 The Problem

**Bug**: UI becomes unresponsive after closing dialogs, requires hard refresh.

**Root Cause**: Dialog `onOpenChange` handlers calling `setState` directly without cleaning up related state (e.g., `selectedItem`), causing memory leaks and stale event listeners.

**Impact**: 22+ dialog instances affected across entire codebase.

## ✅ The Solution

### Pattern: Two-Layer Cleanup

**Layer 1: Parent Component**
```typescript
import { useDialogState } from '@/src/shared/hooks/useDialogState';

const { isOpen, selectedItem, handleDialogChange } = useDialogState<User>();

<EditDialog
  open={isOpen}
  onOpenChange={handleDialogChange}  // ✅ Auto cleanup
  user={selectedItem}
/>
```

**Layer 2: Dialog Component**
```typescript
useEffect(() => {
  if (!open) {
    reset();  // Reset form
  }
}, [open, reset]);
```

## 📊 Status

### ✅ Completed (8 pages, 13 dialogs fixed)

**Priority 1 - Critical CRUD:**
- ✅ Users page (3 dialogs)
- ✅ Roles page (1 dialog)
- ✅ Departments page (3 dialogs)
- ✅ Workspaces page (2 dialogs)
- ✅ Playbooks page (3 dialogs)

**Priority 2 - Frequent Operations:**
- ✅ FormProposal (1 dialog)
- ✅ Workflow Runs (1 dialog)
- ✅ Knowledge/Tags (1 dialog)

### ⚠️ Remaining (~13 dialogs)

**Priority 3 - Lower Frequency:**
- Integrations page (2 dialogs)
- Workflow Builder (multiple dialogs)
- Miscellaneous dialogs

See [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) for details.

## 🎯 Prevention Tools

### Installed & Ready
- ✅ `useDialogState` hook - `apps/admin/src/shared/hooks/useDialogState.ts`
- ✅ `dialog-safe.ts` types - `apps/admin/src/shared/types/dialog-safe.ts`

### Ready to Install (5 min)
- ⏳ Git pre-commit hook - `tools/git-hooks/pre-commit-dialog-check.sh`
- ⏳ VS Code snippets - `tools/vscode/dialog-snippets.code-snippets`
- ⏳ ESLint rule - `tools/eslint/no-direct-dialog-setstate.js`

## 🆘 Quick Reference

```
✅ DO THIS:
const { isOpen, handleDialogChange } = useDialogState<T>();
<Dialog onOpenChange={handleDialogChange}>

❌ NEVER DO THIS:
<Dialog onOpenChange={setIsOpen}>
```

## 📞 Support

**Questions?**
- Check [PREVENTION_GUIDE.md](./PREVENTION_GUIDE.md)
- Review fixed examples: `UsersIQView.tsx`, `RolesListView.tsx`, `PlaybooksIQView.tsx`
- Ask team lead

**Report Issues:**
- Note which dialog is affected
- Check if cleanup handler exists
- Provide steps to reproduce

---

**Last Updated**: 2025-11-04
**Maintained By**: Engineering Team
