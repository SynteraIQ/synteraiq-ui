# TD-002: Remove Hardcoded Business Logic from Cross-Utilization & Budget Features

**Status:** 🟡 Open
**Priority:** High
**Estimated Effort:** 5-7 days
**Created:** 2025-11-03
**Category:** Code Quality / Business Logic Separation

---

## 📋 Summary

Cross-Utilization, Budget Allocations, and Budget Movements features contain hardcoded business logic, workflow assumptions, and legacy code. These violate clean architecture: **"UI displays, backend decides"**.

---

## 🚨 Problem

### **1. Hardcoded Workflow Logic in UI**

**File:** `ProjectAllocationForm.tsx:223`

```typescript
// ❌ HARDCODED BUSINESS LOGIC
{isFullyAllocated && (
  <p className="text-xs text-green-600">✓ SPG step will auto-complete</p>
)}
{shortfall > 0 && (
  <p className="text-xs text-orange-600">→ SPG must allocate remaining {previewAmount(shortfall)}</p>
)}
```

**Issues:**
1. ❌ **Hardcoded workflow structure** - Assumes SPG step exists
2. ❌ **Hardcoded auto-completion logic** - UI shouldn't know when steps complete
3. ❌ **Not configurable** - What if workflow changes? Different playbooks?
4. ❌ **Business rules in presentation layer** - Violates clean architecture

### **2. Workflow Assumptions Throughout Cross-Util**

**Hardcoded patterns found:**
- "HOD must allocate from department projects"
- "SPG allocates if HOD can't fulfill"
- Fixed 2-step approval pattern (HOD → SPG)
- Allocation shortfall calculations in UI

**Why This is Bad:**
- Not reusable for other workflows
- Changing approval flow requires UI changes
- Can't support multi-tier approvals
- Playbook-specific logic hardcoded

---

## 📊 Affected Features

### **Feature 1: Cross-Utilization**

**Files to Audit:**
- `ProjectAllocationForm.tsx` - Hardcoded SPG/HOD logic
- `InternalCrossUtilDialog.tsx` - Workflow assumptions
- `AllocateBudgetsDialog.tsx` - Allocation logic
- `BudgetShortfallAlert.tsx` - Shortfall calculations

**Issues:**
- Workflow step names hardcoded ("SPG", "HOD")
- Auto-completion logic in UI
- Allocation rules in frontend
- No backend-driven workflow configuration

### **Feature 2: Budget Allocations**

**Files to Audit:**
- `apps/admin/src/features/shared/budget/api/` - Check for client-side CRUD
- Budget allocation list views - Verify read-only
- Allocation creation/update flows - Should be backend-only

**Questions:**
- Is budget allocation purely read-only? (✅ Good)
- Or does UI create/update allocations? (❌ Bad)
- Are allocations calculated on backend? (✅ Good)
- Or client-side calculations exist? (❌ Bad)

**TODO:** Full audit needed

### **Feature 3: Budget Movements**

**Files to Audit:**
- Budget movement list/audit trail views
- Movement creation logic (should be backend-only)
- Movement type handling

**Questions:**
- Are movements purely audit logs? (✅ Good)
- Or does UI create movements directly? (❌ Bad)
- Are movement types backend-driven? (✅ Good)
- Or hardcoded enums in frontend? (❌ Bad)

**TODO:** Full audit needed

---

## 📁 Files Requiring Investigation

### **High Priority:**
| File | Issue | Impact |
|------|-------|--------|
| `ProjectAllocationForm.tsx` | Hardcoded SPG/HOD workflow | High - blocks workflow flexibility |
| `InternalCrossUtilDialog.tsx` | Allocation rules in UI | High - business logic in presentation |
| `BudgetShortfallAlert.tsx` | Shortfall calculation logic | Medium - could be backend |

### **Medium Priority:**
| File | Issue | Impact |
|------|-------|--------|
| `AllocateBudgetsDialog.tsx` | Unknown - needs audit | Medium |
| `apps/admin/src/features/shared/budget/api/*` | Unknown - needs audit | Medium |
| Budget allocation CRUD components | Unknown - needs audit | Medium |

### **Legacy Code:**
| File | Status | Action |
|------|--------|--------|
| `useCapexChat-original.ts` | Legacy with formatting | Delete or migrate |
| Deprecated budget components | Unknown - needs audit | Identify & remove |
| Old workflow implementations | Unknown - needs audit | Identify & remove |

---

## ✅ Correct Architecture Pattern

### **How Cross-Util SHOULD Work:**

#### **1. Backend Defines Workflow:**

```python
# Backend: workflow_service.py
class WorkflowConfiguration:
    """Backend provides workflow structure"""

    def get_workflow_steps(self, playbook_id):
        return {
            'steps': [
                {
                    'id': 'hod_allocation',
                    'name': 'HOD Allocation',
                    'role': 'hod',
                    'auto_complete_if': 'fully_allocated',
                    'next_step_if_incomplete': 'spg_allocation'
                },
                {
                    'id': 'spg_allocation',
                    'name': 'SPG Allocation',
                    'role': 'spg',
                    'auto_complete_if': 'fully_allocated'
                }
            ]
        }
```

#### **2. Frontend Displays Configuration:**

```typescript
// ✅ GOOD - Backend-driven workflow
const { data: workflowConfig } = useFetchWorkflowConfig({ playbookSlug });

{workflowConfig.current_step.auto_complete_if === 'fully_allocated' && isFullyAllocated && (
  <p className="text-xs text-green-600">
    ✓ {workflowConfig.current_step.name} will auto-complete
  </p>
)}

{shortfall > 0 && workflowConfig.next_step && (
  <p className="text-xs text-orange-600">
    → {workflowConfig.next_step.name} must allocate remaining {shortfall_display}
  </p>
)}
```

**Benefits:**
- ✅ Works with any workflow configuration
- ✅ No UI changes when workflow changes
- ✅ Supports multiple playbooks
- ✅ Backend controls business rules

---

## 🔧 Solution Approach

### **Phase 1: Audit & Document (Day 1)**

**Tasks:**
1. [ ] Audit all cross-util components for hardcoded logic
2. [ ] Audit budget allocation flows (CRUD vs read-only)
3. [ ] Audit budget movement flows
4. [ ] Identify legacy code for removal
5. [ ] Document all findings in this ticket

### **Phase 2: Backend Workflow API (Days 2-3)**

**Tasks:**
1. [ ] Create workflow configuration API
2. [ ] Add `get_workflow_steps()` endpoint
3. [ ] Include step completion rules
4. [ ] Add workflow state management
5. [ ] Return step messages/labels from backend

### **Phase 3: Update Cross-Util (Days 4-5)**

**Tasks:**
1. [ ] Remove hardcoded SPG/HOD references
2. [ ] Use workflow config API
3. [ ] Make messages backend-driven
4. [ ] Remove allocation logic from UI
5. [ ] Move shortfall logic to backend

### **Phase 4: Budget Features Review (Days 6-7)**

**Tasks:**
1. [ ] Ensure allocations are read-only in UI
2. [ ] Verify movements are audit-only
3. [ ] Remove any client-side CRUD
4. [ ] Ensure calculations are backend-only

### **Phase 5: Legacy Code Cleanup**

**Tasks:**
1. [ ] Remove `useCapexChat-original.ts` (if deprecated)
2. [ ] Remove unused budget components
3. [ ] Remove old workflow implementations
4. [ ] Clean up dead code

---

## 📝 Discovery Checklist

### **Cross-Utilization:**
- [ ] List all workflow assumptions (SPG, HOD, etc.)
- [ ] Find all hardcoded step names
- [ ] Find all auto-completion logic
- [ ] Find all allocation rules in UI
- [ ] Identify calculations that should be backend

### **Budget Allocations:**
- [ ] Is allocation creation in UI or backend-only?
- [ ] Are allocations calculated client-side?
- [ ] Are there hardcoded allocation rules?
- [ ] Is it purely read-only? (✅ Good)

### **Budget Movements:**
- [ ] Is movement creation in UI or backend-only?
- [ ] Are movements just audit logs? (✅ Good)
- [ ] Are movement types hardcoded?
- [ ] Are there client-side movement calculations?

### **Legacy Code:**
- [ ] `useCapexChat-original.ts` - Still used?
- [ ] Old formatting functions - Already removed?
- [ ] Deprecated components - List them
- [ ] Dead code - Identify and remove

---

## 🎯 Success Criteria

### **Architecture:**
- ✅ No hardcoded workflow step names in UI
- ✅ No hardcoded business rules in components
- ✅ Workflow configuration from backend
- ✅ All allocation logic in backend
- ✅ All calculations in backend

### **Budget Features:**
- ✅ Allocations are read-only in UI
- ✅ Movements are audit-only
- ✅ No client-side CRUD operations
- ✅ All business logic in backend

### **Code Cleanliness:**
- ✅ No legacy code remaining
- ✅ No deprecated components
- ✅ No dead code
- ✅ All formatting uses backend (TD-001)

---

## 🚀 Migration Guide

### **Before (❌ BAD):**

```typescript
// Hardcoded workflow logic
{isFullyAllocated && (
  <p>✓ SPG step will auto-complete</p>
)}

// Hardcoded step names
const isHODStep = currentStep === 'hod_allocation';
const isSPGStep = currentStep === 'spg_allocation';
```

### **After (✅ GOOD):**

```typescript
// Backend-driven workflow
const { data: workflow } = useFetchWorkflowState({ proposalId });

{workflow.current_step.will_auto_complete && isFullyAllocated && (
  <p>✓ {workflow.current_step.completion_message}</p>
)}

// Dynamic step handling
const currentStepConfig = workflow.current_step;
const isApproverRole = user.roles.includes(currentStepConfig.required_role);
```

---

## 📚 Reference Examples

**Good Example:** Workflow engine
- Service decides workflow state
- Mapper provides display messages
- Router provides configuration
- Frontend displays what backend provides

**Bad Example:** ProjectAllocationForm
- UI knows about SPG/HOD
- UI decides auto-completion
- UI has business rules
- UI has hardcoded messages

---

## ⚠️ Important Notes

### **DO:**
- ✅ Get workflow config from backend
- ✅ Use backend-provided messages
- ✅ Let backend decide step completion
- ✅ Remove all hardcoded step names
- ✅ Remove legacy/dead code

### **DON'T:**
- ❌ Hardcode workflow step names
- ❌ Put business rules in UI
- ❌ Calculate allocations client-side
- ❌ Assume fixed workflow structure
- ❌ Keep deprecated code

---

## 🔗 Related Tickets

- **TD-001:** Remove local formatting (in progress)
- **TD-003:** TBD - Other architectural issues
- **Feature Request:** Configurable workflows per playbook

---

## 📎 Notes

**Discovery Phase Required:**
This ticket requires a full audit before implementation. The actual scope may be larger or smaller depending on findings.

**Estimated Breakdown:**
- Audit: 1 day
- Backend API: 2 days
- Cross-util refactor: 2 days
- Budget features review: 2 days
- **Total: 5-7 days**

**Risk:**
Medium - Workflow changes could affect active proposals. Need careful testing and migration strategy.

---

**Created by:** Claude Code
**Last Updated:** 2025-11-03
**Next Review:** Before starting cross-util feature work
**Blocked By:** None
**Blocks:** Configurable workflow feature

