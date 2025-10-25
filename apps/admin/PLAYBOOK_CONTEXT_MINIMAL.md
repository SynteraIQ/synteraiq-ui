# ✅ Playbook Context - Minimal Implementation COMPLETE

**Date:** October 25, 2025  
**Status:** 🚀 Ready for Testing  
**Scope:** Minimal MVP - Foundation for Multi-Playbook Support

---

## 🎯 **What Was Built**

Minimal foundation for playbook context to support multiple playbook instances:

1. **PlaybookBadge Component** - Visual indicator of active playbook
2. **usePlaybookContext Hook** - Get playbook from URL and auto-add to API calls
3. **useFetchPlaybookByCode Hook** - Fetch playbook data by code
4. **Navigation Updates** - Include playbook_id in all URLs
5. **Centralized Submenu Config** - DRY principle for navigation
6. **Type Updates** - Added playbook fields to Proposal type

---

## 📊 **Why This Matters**

### **The Problem:**
```
GMR might have multiple CapEx playbook instances:
├─ CapExIQ (General)
├─ CapExIQ (Real Estate)  
└─ CapExIQ (IT Projects)

Each with different:
- Approval workflows
- Form fields
- AI prompts
- Integrations
```

### **The Solution:**
Every entity (Proposal, Project, Approval) must know **which playbook instance** created it via `playbook_id`.

---

## 🔧 **Components Created**

### **1. PlaybookBadge** ✅
**Location:** `src/ui/PlaybookBadge/PlaybookBadge.tsx`

**Features:**
- Shows playbook name (e.g., "CapExIQ")
- Shows version (e.g., "v2.0.0")
- Shows playbook ID (truncated, with copy button)
- Shows status badge (Active/Draft/Archived)
- Clean, compact design

**Usage:**
```tsx
<PlaybookBadge
  playbookName="CapExIQ"
  playbookVersion="2.0.0"
  playbookId="abc-123-def-456"
  playbookSlug="capex"
  status="active"
/>
```

### **2. usePlaybookContext Hook** ✅
**Location:** `src/hooks/usePlaybookContext.ts`

**Features:**
- Reads playbook_id from URL query params
- Provides `withPlaybook()` helper to auto-add playbook_id to API calls
- Type-safe
- Required variant with error handling

**Usage:**
```tsx
const { playbookId, withPlaybook } = usePlaybookContext();

const handleSubmit = async (formData) => {
  const payload = withPlaybook(formData);  // ✅ Auto-adds playbook_id
  await createProposal(payload);
};
```

### **3. useFetchPlaybookByCode Hook** ✅
**Location:** `src/hooks/useFetchPlaybookByCode.ts`

**Features:**
- Fetches playbook by code (e.g., "CAPEX")
- Returns: id, name, version, manifest, status
- Cached for 5 minutes

**Usage:**
```tsx
const { data: playbook } = useFetchPlaybookByCode('CAPEX');
// Returns: { id, name, version, manifest, status, ... }
```

### **4. Centralized Submenu Config** ✅
**Location:** `src/config/playbook-navigation.ts`

**Features:**
- `CAPEX_SUBMENU_TABS` - Shared array
- `FIELD_SUBMENU_TABS` - Placeholder for future
- `KNOWLEDGE_SUBMENU_TABS` - Placeholder for future
- `getPlaybookSubMenuTabs()` - Helper function

**Usage:**
```tsx
import { CAPEX_SUBMENU_TABS } from '@/src/config/playbook-navigation';

<PlaybookSubNav tabs={CAPEX_SUBMENU_TABS} />
```

---

## 🔗 **Navigation Flow**

### **Before:**
```
Click CapExIQ → /beezops/finance/capex
(No playbook context!)
```

### **After:**
```
Click CapExIQ → /beezops/finance/capex?playbook_id=abc-123&playbook_version=2.0.0
                                      ↑ Playbook context in URL!
```

### **All Pages Receive Context:**
```
AI Insights:  /finance/capex?playbook_id=...
Proposals:    /finance/capex/proposals?playbook_id=...
Approvals:    /finance/capex/approvals?playbook_id=...
Projects:     /finance/capex/projects?playbook_id=...
AOP Upload:   /finance/capex/aop?playbook_id=...
```

---

## 📝 **Type Definitions Updated**

### **Proposal Interface:**
```typescript
export interface Proposal {
  id: string;
  proposal_no: string;
  name: string;
  
  // ✅ NEW: Playbook context (REQUIRED for multi-instance support)
  playbook_id: string;         // Which playbook instance created this
  playbook_name?: string;      // Playbook display name (from join)
  playbook_version?: string;   // Version at creation time
  
  // ... rest of fields
}
```

**Same pattern needed for:**
- AOPProject
- ApprovalRequest
- CrossUtilizationRequest
- All other domain entities

---

## 🎨 **Pages Updated**

| Page | Component | Updated |
|------|-----------|---------|
| AI Insights | `page.tsx` | ✅ Shows PlaybookBadge, uses shared tabs |
| Proposals | `ProposalsListView.tsx` | ✅ Uses shared tabs |
| AOP Upload | `AopListView.tsx` | ✅ Uses shared tabs |
| Upload | `upload/page.tsx` | ✅ Uses shared tabs |
| Workflow | `CapexWorkflowView.tsx` | ✅ Uses shared tabs |

**Remaining:**
- [ ] Projects page
- [ ] Approvals page
- [ ] Ask page

---

## 🚀 **What's Next (Tomorrow)**

### **Backend:**
1. Ensure all entity responses include playbook info
2. Add playbook join to list queries
3. Validate playbook_id in create/update endpoints

### **Frontend:**
1. Update remaining pages (Projects, Approvals, Ask)
2. Add PlaybookBadge to all playbook pages
3. Update create forms to use `withPlaybook()` helper
4. Add playbook column to list views
5. Continue with Cross-Utilization feature

### **Future (Phase 2):**
1. Move submenu config to backend manifest
2. Dynamic playbook page renderer
3. Custom playbook creator UI
4. Playbook marketplace

---

## ✅ **Current Status**

**What Works Now:**
- ✅ Playbook ID in navigation URLs
- ✅ Playbook badge showing real data
- ✅ usePlaybookContext hook ready to use
- ✅ Centralized submenu config (DRY)
- ✅ Type definitions updated

**What's Ready for Tomorrow:**
- ✅ Hook up create forms to use playbook_id
- ✅ Add playbook column to tables
- ✅ Complete remaining pages
- ✅ Backend integration testing

---

## 📋 **Code Examples**

### **Using PlaybookContext in Forms:**
```tsx
import { usePlaybookContext } from '@/src/hooks/usePlaybookContext';

const CreateProposalForm = () => {
  const { withPlaybook } = usePlaybookContext();
  
  const handleSubmit = async (formData) => {
    // Auto-adds playbook_id
    const payload = withPlaybook({
      title: formData.title,
      amount: formData.amount,
      department_id: formData.department_id,
    });
    
    // payload = {
    //   title: "...",
    //   amount: 100,
    //   department_id: "...",
    //   playbook_id: "abc-123",      ← Auto-added!
    //   playbook_version: "2.0.0"    ← Auto-added!
    // }
    
    await createProposal(payload);
  };
};
```

### **Displaying Playbook in Lists:**
```tsx
const columns = [
  {
    key: 'playbook',
    label: 'Process',
    render: (proposal) => (
      <Badge variant="outline">
        {proposal.playbook_name || 'Unknown'}
        <span className="text-xs ml-1">v{proposal.playbook_version}</span>
      </Badge>
    )
  }
];
```

---

## 🎯 **Key Takeaways**

1. **playbook_id is REQUIRED** - Every entity must have it
2. **Navigation includes context** - URL has playbook_id
3. **Badge shows what's active** - Users know which instance
4. **withPlaybook() helper** - Easy to use in forms
5. **Centralized config** - DRY principle for submenus

---

## 📊 **Impact**

**Before (Single Playbook):**
```
All proposals → Same CapEx process
Can't customize per use case
```

**After (Multi-Instance):**
```
Real Estate proposals → CapExIQ (Real Estate)
IT proposals → CapExIQ (IT Projects)
General proposals → CapExIQ (General)

Each follows different workflows! ✅
```

---

**Foundation is SOLID!** Ready to continue tomorrow! 🚀

