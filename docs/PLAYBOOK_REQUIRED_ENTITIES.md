# Playbook-Required Entities - Implementation Plan

**Date**: October 27, 2025  
**Goal**: Ensure playbook-specific entities cannot be accessed at account level  
**Status**: 🔄 In Progress

---

## 🎯 Why This Matters

Some entities are **playbook-specific** (tied to workflows, approval chains, etc.) and should NOT be accessible at account level. Users must select a playbook to see/manage these entities.

---

## 📋 Entity Classification

### **Playbook-Required** (Need `useRequiredPlaybookContext`)

These entities are inherently tied to playbooks:

1. **✅ Approval Matrices** - Already implemented
   - File: `approval-matrices/views/ApprovalMatricesIQView.tsx`
   - Status: Complete ✅

2. **🔄 Approval Chains** - TO DO
   - File: `approval-chains/views/ApprovalChainsIQView.tsx`
   - Reason: Chains are used by matrices which are playbook-specific

3. **🔄 Workflow Definitions** - TO DO
   - File: `workflow/views/CapexWorkflowView.tsx`
   - Reason: Workflows are playbook-specific

4. **🔄 Proposals** - TO DO
   - Files: `proposals/views/*`
   - Reason: Proposals are tied to playbooks

5. **🔄 Projects** - TO DO
   - File: `projects/views/ProjectListView.tsx`
   - Reason: Projects are playbook-specific

---

### **Account-Level OK** (No playbook required)

These can work at account level:

1. **✅ AOP Upload** - Account/workspace level, not playbook-specific
2. **✅ Approvals** - Can view across account
3. **✅ Cross-Utilization** - Account-level view
4. **✅ Analytics** - Can aggregate across playbooks
5. **✅ Ask/Chat** - General assistant

---

## 🔧 Implementation Template

For each playbook-required entity, apply this pattern:

```typescript
export const [EntityName]IQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');
  
  // Require playbook context - throws error if not present
  let playbookId: string | null = null;
  try {
    const context = useRequiredPlaybookContext();
    playbookId = context.playbookId;
  } catch (error) {
    // Show user-friendly error when playbook is not selected
    return (
      <IQPanelView>
        <PlaybookSubNavWithDropdown
          playbook={{ name: 'AI CapEx Assistant', slug: 'capex', color: colors.hex }}
          tabs={CAPEX_SUBMENU_TABS_V2}
          baseHref={prefix + '/finance/capex'}
          currentPath={pathname}
          queryParams={searchParams}
          onNavigate={(path) => router.push(path)}
        />
        <div className="flex flex-col items-center justify-center h-[500px] space-y-4">
          <Shield className="h-16 w-16 text-muted-foreground/30" />
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">Playbook Required</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              [Entity name] are playbook-specific. Please select a playbook to continue.
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push(`/${slug}/finance/capex`)}>
            Go to CapEx Home
          </Button>
        </div>
      </IQPanelView>
    );
  }
  
  // Continue with normal rendering...
  // Pass playbookId to fetch hooks
};
```

---

## 📝 Implementation Checklist

### **Phase 1: Critical (Approval Flow)**
- [x] Approval Matrices
- [ ] Approval Chains
- [ ] Workflow Definitions

### **Phase 2: Core Entities**
- [ ] Proposals
- [ ] Projects

### **Phase 3: Secondary**
- [ ] IOWBS (if playbook-specific)
- [ ] Cross-Utilization (if playbook-specific)

---

## 🧪 Testing Checklist

For each entity:

**Test 1: Without Playbook**
```
URL: /beezops/finance/capex/[entity]
Expected: Shows "Playbook Required" error screen
```

**Test 2: With Playbook**
```
URL: /beezops/finance/capex/[entity]?playbook_id=xxx
Expected: Shows normal list/data
```

**Test 3: Navigation Preservation**
```
Click navigation links
Expected: Query params preserved (?playbook_id=xxx)
```

---

## ✅ Benefits

1. **Data Integrity** - Prevents mixing data across playbooks
2. **User Clarity** - Forces users to select context
3. **Consistent UX** - Same error pattern everywhere
4. **Security** - Ensures proper scoping

---

**Ready to implement all entities!** 🚀

