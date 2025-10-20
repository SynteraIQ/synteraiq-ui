# Data Isolation Implementation Plan
## Organizations + Departments + Linear-Style Filtering

---

## 🎯 **Architecture Overview**

### **Two Isolation Layers:**

**1. Organizations (workspace_id) - Data Visibility**
- Controls WHO can see data
- NULL = Account-level (visible to all)
- UUID = Org-scoped (team only)
- Types: Business Unit, Other

**2. Departments (department_id) - Budget & Ownership**
- Controls budget allocation tracking
- Team/cost center organization
- Optional hierarchy
- Manager assignment

---

## 📋 **Implementation Phases**

### **PHASE 1: Add Departments to Menu** ⏱️ 15 min

**Files to Update:**
- `apps/admin/src/ui/LeftNav/LeftNav.tsx`
- `apps/admin/src/ui/LeftNav/utils/iconMap.ts`

**Changes:**
```tsx
// Add to account section nav items
{
  id: 'departments',
  label: 'Departments',
  href: `/${accountSlug}/account/departments`,
  icon: Building2
}
```

**Verify:**
- Click Departments in nav → navigates to departments page
- Page already exists at `/account/departments/page.tsx`

---

### **PHASE 2: Verify Departments Page** ⏱️ 15 min

**Check Existing Implementation:**
- `apps/admin/app/[slug]/account/departments/page.tsx`
- `apps/admin/app/[slug]/account/departments/views/DepartmentsIQView.tsx`

**Required Features:**
- [ ] List departments (DataTable)
- [ ] Create department (dialog with budget fields)
- [ ] Edit department
- [ ] Delete department
- [ ] Fields: name, code, budget, cost_center, manager, parent

**If Missing:** Create basic CRUD (copy from WorkspacesListView pattern)

---

### **PHASE 3: Create Reusable Filter Components** ⏱️ 30 min

**Component 1: OrgDeptFilter.tsx**

```tsx
// apps/admin/src/components/filters/OrgDeptFilter.tsx

interface OrgDeptFilterProps {
  selectedOrg: string | null;
  selectedDept: string | null;
  onOrgChange: (orgId: string | null) => void;
  onDeptChange: (deptId: string | null) => void;
  showOrgFilter?: boolean;
  showDeptFilter?: boolean;
}

export function OrgDeptFilter({
  selectedOrg,
  selectedDept,
  onOrgChange,
  onDeptChange,
  showOrgFilter = true,
  showDeptFilter = true
}: OrgDeptFilterProps) {
  const { data: orgsResponse } = useFetchWorkspaces();
  const { data: deptsResponse } = useFetchDepartments();
  
  const orgs = orgsResponse?.data || [];
  const depts = deptsResponse?.data || [];
  
  return (
    <div className="flex gap-2">
      {showOrgFilter && (
        <Select value={selectedOrg || 'all'} onValueChange={onOrgChange}>
          <SelectTrigger className="w-[200px]">
            <Building className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Organizations</SelectItem>
            <SelectItem value="null">Account Level</SelectItem>
            <Separator />
            {orgs.map(org => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      
      {showDeptFilter && (
        <Select value={selectedDept || 'all'} onValueChange={onDeptChange}>
          <SelectTrigger className="w-[200px]">
            <Building2 className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {depts.map(dept => (
              <SelectItem key={dept.id} value={dept.id}>
                {dept.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
```

**Component 2: OrgDeptSelector.tsx**

```tsx
// For create/edit forms

interface OrgDeptSelectorProps {
  orgValue: string | null;
  deptValue: string | null;
  onOrgChange: (value: string | null) => void;
  onDeptChange: (value: string | null) => void;
  orgLabel?: string;
  deptLabel?: string;
  orgRequired?: boolean;
  deptRequired?: boolean;
}

export function OrgDeptSelector({...}) {
  // Similar to filter but for forms
  // Shows "Account Level" option
  // Required validation support
}
```

---

### **PHASE 4: Add Filters to Lists** ⏱️ 1 hour

**Pages to Update:**

**1. Proposals List** (`apps/admin/app/[slug]/finance/capex/proposals/page.tsx`)
```tsx
const [selectedOrg, setSelectedOrg] = useState<string | null>(() => 
  localStorage.getItem('capex_org_filter') || 'all'
);
const [selectedDept, setSelectedDept] = useState<string | null>(() =>
  localStorage.getItem('capex_dept_filter') || 'all'
);

// Save to localStorage on change
useEffect(() => {
  if (selectedOrg) localStorage.setItem('capex_org_filter', selectedOrg);
  if (selectedDept) localStorage.setItem('capex_dept_filter', selectedDept);
}, [selectedOrg, selectedDept]);

// Pass to API
const { data } = useFetchProposals({
  workspace_id: selectedOrg === 'all' ? undefined : selectedOrg,
  department_id: selectedDept === 'all' ? undefined : selectedDept
});
```

**Add filter UI:**
```tsx
<PageHeader title="Proposals" />
<OrgDeptFilter
  selectedOrg={selectedOrg}
  selectedDept={selectedDept}
  onOrgChange={setSelectedOrg}
  onDeptChange={setSelectedDept}
/>
<ProposalsDataTable data={filteredProposals} />
```

**Apply to:**
- [ ] CapEx Proposals list
- [ ] CapEx Approvals list
- [ ] Workflows list
- [ ] Knowledge Documents list

---

### **PHASE 5: Add Selectors to Create Forms** ⏱️ 1 hour

**Pages to Update:**

**1. Create Proposal Form** (`apps/admin/app/capex-proposal/FormCreateProposal.tsx`)

```tsx
// Add fields
<OrgDeptSelector
  orgValue={formData.workspace_id}
  deptValue={formData.department_id}
  onOrgChange={(val) => setFormData({...formData, workspace_id: val})}
  onDeptChange={(val) => setFormData({...formData, department_id: val})}
  orgLabel="Organization (Optional)"
  deptLabel="Department (Budget)"
  orgRequired={false}
  deptRequired={false}
/>
```

**Pre-fill with last used:**
```tsx
useEffect(() => {
  const lastOrg = localStorage.getItem('last_proposal_org');
  const lastDept = localStorage.getItem('last_proposal_dept');
  if (lastOrg) setFormData({...formData, workspace_id: lastOrg});
  if (lastDept) setFormData({...formData, department_id: lastDept});
}, []);
```

**Apply to:**
- [ ] Create Proposal form
- [ ] Create Workflow form
- [ ] Upload Document form
- [ ] Create AOP Project form

---

### **PHASE 6: Backend API Updates** ⏱️ 45 min

**Update List Methods to Accept Filters:**

**ProposalService.list_proposals:**
```python
async def list_proposals(
    account_id: UUID,
    workspace_id: Optional[UUID] = None,  # NEW filter
    department_id: Optional[UUID] = None,  # NEW filter
    status: Optional[str] = None,
    ...
):
    query = select(Proposal).where(
        Proposal.account_id == account_id
    )
    
    # Organization filter
    if workspace_id and workspace_id != 'all':
        if workspace_id == 'null':
            # Show only account-level
            query = query.where(Proposal.workspace_id.is_(None))
        else:
            # Show specific org
            query = query.where(Proposal.workspace_id == workspace_id)
    # else: show all (account + all orgs)
    
    # Department filter
    if department_id and department_id != 'all':
        query = query.where(Proposal.department_id == department_id)
    
    return await query.all()
```

**Update:**
- [ ] `proposal_service.py` - list_proposals
- [ ] `approval_service.py` - list_approvals  
- [ ] `workflow_service.py` - list_workflows
- [ ] `document_service.py` - list_documents

---

### **PHASE 7: Update API Contracts** ⏱️ 30 min

**Add filter params to contracts:**

```python
# api_gateway/contracts/v1/finance/capex/proposal.py

class ListProposalsRequest(BaseModel):
    page: int = 1
    page_size: int = 20
    status: Optional[str] = None
    workspace_id: Optional[UUID] = None  # NEW
    department_id: Optional[UUID] = None  # NEW
```

**Update routers:**
```python
@router.get("/proposals")
async def list_proposals(
    workspace_id: Optional[UUID] = Query(None, description="Filter by organization"),
    department_id: Optional[UUID] = Query(None, description="Filter by department"),
    ...
):
    # Pass to service
```

---

### **PHASE 8: Testing** ⏱️ 30 min

**Test Matrix:**

| Action | Organization | Department | Expected |
|--------|-------------|-----------|----------|
| Create Proposal | None | IT | ✅ Account-level, IT budget |
| Create Proposal | Sales BU | IT | ✅ Sales sees, IT pays |
| Create Proposal | Sales BU | None | ✅ Sales sees, no budget |
| List Proposals | All | All | ✅ See everything (admin) |
| List Proposals | Sales | All | ✅ Only Sales proposals |
| List Proposals | null | IT | ✅ Account-level IT proposals |

**User Scenarios:**

**Account Admin:**
- Can see all orgs + depts
- Can create in any org/dept
- Filter shows "All" by default

**Department Manager (IT):**
- Can see only IT dept proposals
- Can create in IT dept
- Filter locked to IT

**Operator:**
- Can see assigned org/dept
- Can create in their dept
- Limited filters

---

## **Implementation Order:**

### **Session 1: Menu + Filters (2 hours)**
1. Add Departments to menu (15 min)
2. Create OrgDeptFilter component (30 min)
3. Add filters to Proposals list (30 min)
4. Backend: update list_proposals (30 min)
5. Test filtering (15 min)

### **Session 2: Create Forms (2 hours)**
1. Create OrgDeptSelector component (30 min)
2. Add to Create Proposal form (30 min)
3. Add localStorage smart defaults (30 min)
4. Backend: verify create accepts optional fields (15 min)
5. Test creation flows (15 min)

### **Session 3: Expand to All Playbooks (1 hour)**
1. Add filters to Workflows (20 min)
2. Add filters to Documents (20 min)
3. Add selectors to other forms (20 min)

---

## **Final User Experience:**

### **Creating a Proposal:**
```
1. Click "Create Proposal"
2. Form shows:
   - Organization: [Last Used: Sales BU ▼]  ← Remembered
   - Department: [Last Used: IT ▼]          ← Remembered
3. User can change or leave as-is
4. Submit → Saved with selections
```

### **Filtering Proposals:**
```
1. Go to Proposals list
2. See filters:
   - [All Organizations ▼] [All Departments ▼]
3. Select "Sales BU" → list updates
4. Selection remembered for next visit
```

### **Account Admin Experience:**
- Sees "All" by default
- Can switch to any org/dept
- Full visibility

### **Regular User Experience:**
- Sees their assigned org/dept by default
- Can switch within their access
- Limited visibility

---

## **Success Criteria:**

✅ Departments menu item visible
✅ Can create account-level proposals (no org/dept)
✅ Can create org-scoped proposals
✅ Can filter by org and/or dept
✅ Selections remembered (localStorage)
✅ Works for all playbooks (CapEx, Field, Knowledge)

---

## **Technical Debt Avoided:**

✅ No "primary" workspace/department
✅ No complex user context switching
✅ No workspace_id in JWT
✅ Simple membership model
✅ Follows Linear/Slack patterns

---

**Estimated Total: 5-6 hours to complete full implementation**

**All TODOs are incremental and non-breaking!**

