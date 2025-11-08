# CapEx Submenu Pages - Content Analysis

## Overview

Analysis of all 8 CapEx playbook submenu pages to understand functionality before merging/refactoring.

---

## 1. Overview (Landing Page)
**Route:** `/playbooks/capex`
**Component:** `PlaybookAIInsights`

### Current Content:
- AI-powered insights dashboard
- Quick action cards for navigation
- AI chat interface

### Features:
- Upload AOP
- View Budget
- Manage Projects
- View Proposals
- View Approvals

### Merge Potential: ⭐⭐⭐
**Could become:** Comprehensive dashboard with stats from all sections

---

## 2. Approval Chains
**Route:** `/playbooks/capex/approval-matrices`
**Component:** `ApprovalMatricesIQView`

### Current Content:
- Linear table of approval matrices
- Create/Edit/Delete matrices
- Approval conditions (amount ranges)
- Approval sequences (business roles)
- Priority levels

### Features:
- Define amount-based approval rules ($0-50K → HOD, $50K-500K → CFO, etc.)
- Set budgeted/unbudgeted conditions
- Configure approval chains with business roles
- Active/inactive status toggle

### Merge Potential: ❌
**Keep separate:** Core setup/admin functionality, distinct purpose

---

## 3. AOP (Annual Operating Plan)
**Route:** `/playbooks/capex/aop`
**Component:** `AopListView`

### Current Content:
- File upload interface (drag-and-drop)
- Fiscal year selector (FY 2024-2026)
- Upload history list
- Upload details sidebar
- Upload statistics (projects created/updated/skipped)

### Features:
- Upload Excel/CSV files
- Select financial year
- Track upload progress
- View upload history
- See projects created from AOP

### Merge Potential: ⭐⭐⭐⭐⭐
**MERGE WITH:** Projects page (as discussed)

---

## 4. Projects
**Route:** `/playbooks/capex/projects`
**Component:** `ProjectListView`

### Current Content:
- Project list/grid
- Project details sidebar
- Project insights
- AI chat for projects

### Features:
- View all capital projects
- Filter and search projects
- Project details (budget, timeline, status)
- Project insights and analytics

### Merge Potential: ⭐⭐⭐⭐⭐
**MERGE WITH:** AOP page → "AOP - Annual Operating Plan"
**Combined page would have:**
- Tab 1: "Upload AOP" - Import interface
- Tab 2: "Projects" - List of projects from AOP
- Unified workflow: Upload AOP → View/Manage Projects

---

## 5. Proposals
**Route:** `/playbooks/capex/proposals`
**Component:** `ProposalsListView` / `CreateProposalView` / `EditProposalView`

### Current Content:
- Proposals list with pagination
- Create proposal form
- Edit proposal form
- Multi-tab sidebar (Workflow, Insights, Details)
- Attachment support

### Features:
- Create new proposals
- Edit existing proposals
- View proposal status
- Track proposal workflow
- View attached documents
- Filter by status/department

### Merge Potential: ❌
**Keep separate:** Core workflow functionality, high usage

---

## 6. Approvals
**Route:** `/playbooks/capex/approvals`
**Component:** `ApprovalsListView`

### Current Content:
- Approvals list with filters
- "My Approvals" toggle
- Multi-step approval workflows
- Multi-tab sidebar (Workflow, Insights, Details)

### Features:
- View pending approvals
- Filter to "My Approvals"
- Approve/Reject/Escalate actions
- Track approval workflow steps
- View proposal details within approval
- Attachment viewing

### Merge Potential: ❌
**Keep separate:** Critical approval functionality, approver-focused

---

## 7. Budget
**Route:** `/playbooks/capex/budget`
**Component:** `BudgetView`

### Current Content:
**Tab 1: Allocations**
- Summary metrics (Total, Allocated, Reserved, Available)
- Department breakdown
- Budget utilization progress bars
- Fiscal year filter
- Budget type filter (CapEx/OpEx)

**Tab 2: Movements**
- Budget movements timeline
- Before/after state for movements
- Movement type filter
- Proposal linkage

### Features:
- View budget by department
- Track budget utilization
- Monitor budget movements/reallocations
- Filter by fiscal year and department
- View movement details

### Merge Potential: ⭐
**Could merge with:** Cross-Utilization (both track budget movement)
**But:** Different enough purposes - keep separate for now

---

## 8. Cross-Utilization
**Route:** `/playbooks/capex/cross-utilization`
**Component:** `CrossUtilRequestsIQView`

### Current Content:
- Cross-utilization requests table
- Request type (Internal/External)
- Requested vs Allocated amounts
- Progress bars for allocation
- Request status tracking

### Features:
- View budget reallocation requests
- Track internal/external requests
- Monitor allocation progress
- View request details
- Search by entity, type, status

### Merge Potential: ⭐
**Could merge with:** Budget page (both track budget movement)
**But:** Different user journey - keep separate for now

---

## Recommended Merges

### High Priority: AOP + Projects ✅
**New page name:** "AOP - Annual Operating Plan"
**Structure:**
- Section 1: Upload AOP (drag-and-drop, fiscal year, history)
- Section 2: Projects Grid (all projects from AOP)
- Unified workflow: Upload → Manage

**Benefits:**
- Clear relationship: AOP creates projects
- Reduces navigation complexity
- Natural workflow progression

**Implementation:**
- Keep route `/playbooks/capex/aop`
- Combine `AopListView` + `ProjectListView` into tabs or sections
- OR: Single page with conditional display (upload section → projects grid)

---

### Medium Priority: Budget + Cross-Utilization 🤔
**Why merge:**
- Both track budget movements
- Cross-utilization = budget reallocation
- Related concepts

**Why keep separate:**
- Different user personas (budget tracker vs requestor)
- Different actions (view vs request)
- Cross-utilization is more transactional

**Recommendation:** Keep separate for now, revisit later

---

### No Merge: Keep Separate ❌
- **Overview** - Landing page/dashboard
- **Approval Chains** - Setup/admin functionality
- **Proposals** - Core creation workflow
- **Approvals** - Core approval workflow

---

## Next Steps

1. **Merge AOP + Projects:**
   - Design combined page structure
   - Decide: Tabs vs Sections vs Conditional display
   - Update navigation config
   - Implement merged view

2. **Update Overview:**
   - Add real stats/metrics dashboard
   - Link to all key pages
   - Show recent activity

3. **Test navigation flow:**
   - New user onboarding path
   - Regular user workflow
   - Admin setup flow

---

## Final Submenu Structure (After AOP+Projects Merge)

1. **Overview** - Dashboard/landing
2. **Approval Chains** - DOP setup
3. **AOP - Annual Operating Plan** - Upload + Projects (MERGED)
4. **Proposals** - Create requests
5. **Approvals** - Approve/track
6. **Budget** - Monitor spend
7. **Cross-Utilization** - Share assets

**Result:** 7 tabs instead of 8, clearer workflow
