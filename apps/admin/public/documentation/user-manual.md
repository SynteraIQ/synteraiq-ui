# SynteraIQ User Manual

## Table of contents

1. [Introduction](#1-introduction)
2. [Getting started](#2-getting-started)
3. [Core concepts](#3-core-concepts)
4. [Tasks by area](#4-tasks-by-area)
5. [Troubleshooting and FAQ](#5-troubleshooting-and-faq)
   - [Common issues](#common-issues)
   - [FAQ](#faq)
6. [Appendix](#6-appendix)
   - [Glossary](#glossary)
   - [Role–task matrix](#role-task-matrix)

---

## 1. Introduction

### What SynteraIQ is

**SynteraIQ** is a platform for managing capital expenditure (CapEx) proposals, approvals, budgets, and cross-utilization of funds across departments and projects. You use it to create proposals, route them through approvers (such as Heads of Department and Strategic Planning), track status, and—when budget is short—request or approve reallocation of budget from existing projects (cross-utilization). SynteraIQ also supports organization setup (users, departments, business roles) at **account** level, governance (platform roles, audit), and integrations. Assistants are enabled at account level.

### Who this manual is for

This manual is for everyone who uses SynteraIQ to do their job:

| Role | Typical use |
|------|-------------|
| **SPG Team / Asst Admin** | Full access to AOP, proposals, approvals, workflow, and user management (create, edit, delete, export, audit). |
| **Initiators (All Departments)** | Create, edit, and submit proposals; view AOP (relevant dept); limited access to approval comments/meeting outcomes. |
| **GM / VP / EVP** | View department proposals; approve/reject/hold as per Delegation of Power (DoP). |
| **Dy. CEO** | View all proposals; approve/reject/hold as per matrix. |
| **CEO** | View all proposals; final approval for proposals above threshold (e.g. >20L). |
| **Admin Role (IT/System)** | View all logs/actions; CRUD users for RBAC. |

See the [Role–task matrix](#role-task-matrix) in the Appendix for the full access matrix. If you develop or integrate with SynteraIQ (APIs, backend), contact your admin or IT team for technical documentation.

### How to use this manual

- **Skim the table of contents** above to jump to the section you need.
- **Getting started** (Section 2) covers logging in, choosing your account, and the main navigation—read this first if you are new.
- **Core concepts** (Section 3) explains assistants, proposals, approvals, budget, cross-utilization, and roles in plain language.
- **Tasks by area** (Section 4) gives step-by-step "How to…" instructions for proposals, approvals, cross-utilization, organization, governance, and integrations.
- **Troubleshooting and FAQ** (Section 5) lists common issues and short answers.
- **Appendix** (Section 6) has a glossary and a role–task matrix.

You can read in order or go directly to the task or concept you need.

---

## 2. Getting started

### Logging in

You need a SynteraIQ account and access to your organization's instance.

- **Email and password:** Enter the email and password provided by your admin. Use the **Log in** (or **Sign in**) option on the login page.
- **SSO / LDAP:** If your organization uses Single Sign-On (SSO) or LDAP (Lightweight Directory Access Protocol), choose the **SSO** or **LDAP** option and follow the prompts. You may be redirected to your company's identity provider; sign in there, then you will be returned to SynteraIQ.

**First time?** If you do not have an account, contact your SynteraIQ administrator. They can create your user and assign the right roles and permissions.

### Account

After you log in:

1. **Account** – You work in the context of an **account** (organization). If your instance shows an account switcher, pick the account you work in. All work—proposals, approvals, assistants, users, and departments—is scoped to the account.
2. **First-time experience** – If you see an onboarding or welcome screen, follow the short steps to set your default account. You can change it later if you have access to more than one account.

**Tip:** Many tasks (e.g. proposals, approvals) are done in the context of your account. Make sure you have the correct account selected before creating or approving items.

### Main navigation

The main app uses a **left navigation** panel. High-level areas you will see (names may vary slightly by configuration) are:

| Area | What it's for |
|------|----------------|
| **Insights** | Overview and dashboards (e.g. proposals, approvals, budget summary). |
| **Organization** | **Users** – manage users in the account. **Departments** – manage departments. **Business Roles** – define and assign business roles (e.g. HOD, SPG). |
| **Governance** | **Platform Roles** – manage platform-level roles and permissions. **Audit** – view audit logs. **Manage Assistants** – manage assistants at account level. |
| **Integrations** | Configure and manage integrations (e.g. external systems, APIs). |
| **AI ASSISTANTS** | Each assistant appears as an entry. Open one to work on proposals, cross-utilization, or other tasks. |
| **Documentation** | This user manual—how to use SynteraIQ. |

Navigation may show only the areas you have permission to see. If you don't see an item, your admin may need to grant you the right platform or business role.

### Where to get help

- **In-app:** Use **Documentation** in the left nav (this manual), or look for **Help**, **?** icon, or **Support** in the header or footer.
- **Your admin:** For access issues, missing menus, or "you don't have permission" messages, contact your SynteraIQ or IT administrator.

---

## 3. Core concepts

### 3.1 Assistants

**Assistants** (shown under **AI ASSISTANTS** in the left nav) are the way SynteraIQ delivers workflows. Each assistant defines the types of proposals, the approval steps, and optional features like cross-utilization. Assistants are enabled at **account** level. You open an assistant from the left navigation to create proposals, view lists, or work on approvals.

### 3.2 Proposals and approvals

A **proposal** has a simple **lifecycle**:

1. **Draft** – You create and edit it; it is not yet sent for approval.
2. **Submitted** – You submit it; it enters the approval workflow.
3. **In approval** – One or more approvers (e.g. HOD, SPG) review it.
4. **Approved** or **Rejected** – The workflow completes. You can attach documents and track status from the assistant or from **Approvals**.

**Approvals** are items waiting for your decision. Approvers see them under **Approvals** in the left nav or inside the assistant. You can **approve**, **reject**, or—when cross-utilization is involved—**approve with allocation** by selecting which budget sources (e.g. projects) to use and for how much.

### 3.3 Budget and cross-utilization

**Budget** is tracked per department, project, or proposal. When the amount you need for a proposal exceeds the available budget, **cross-utilization** lets you reallocate budget from existing projects to cover the shortfall.

- **Internal cross-utilization** – Reallocation **within the same department**. The department's **HOD (Head of Department)** selects which projects (budget sources) to use and the amount from each. A **strategic approver** (e.g. SPG) is involved only if the requested amount is greater than the department's available budget.
- **External cross-utilization** – Reallocation **from another department**. The **source** department's HOD selects budget sources and amounts. A **strategic approver** (e.g. SPG) is **always** involved for cross-department transfers. After approval, budget effectively moves from the source department to the requesting department.

The system ensures that the **total allocated from chosen sources equals the requested amount** before the request can be approved.

### 3.4 Roles and permissions

Two kinds of roles affect what you can do:

- **Business roles** (e.g. HOD, SPG, Finance Manager) define **who approves what** in an assistant. They are assigned per department via **Organization → Business Roles**. For example, the HOD for a department approves proposals and cross-utilization for that department; the SPG approves strategic or cross-department allocations.
- **Platform roles** control access to **areas of the app** (e.g. Organization, Governance, Integrations, Audit). Admins assign platform roles to users. Without the right platform role, you will not see menus such as Users or Audit.

**Who can do what** in SynteraIQ is determined by both: business roles (for creating/approving proposals and cross-utilization) and platform roles (for admin and governance tasks).

---

## 4. Tasks by area

### 4.1 Proposals

**How to create and submit a proposal**

1. Open the assistant from the left navigation under **AI ASSISTANTS**.
2. Go to the proposals list and choose **Create proposal** (or equivalent).
3. Fill in the form: **name**, **description**, **justification**, **category** (budgeted or unbudgeted), **amount** (e.g. in lacs), and any optional fields (e.g. AOP project for budgeted, cost breakdown). If your proposal needs budget from other projects, choose **cross-utilization** type (internal or external) as shown in the form.
4. **Attach documents** if needed (use the file upload on the form).
5. Save as **Draft** to continue later, or **Submit** to send the proposal into the approval workflow. Once submitted, the proposal appears in the list with status *Submitted* or *In approval*.
6. **Track status** from the proposals list or by opening the proposal; the workflow view shows current step and approvers.

**How to attach documents and track status**

- When creating or editing a proposal, use the **attachments** or **files** section to upload documents. Supported formats depend on your instance (e.g. PDF, images).
- To track status: open the assistant (under **AI ASSISTANTS**) and open your proposal. The **workflow** or **status** section shows the current stage (draft, submitted, in approval, approved, rejected) and who has approved or is pending.

### 4.2 Approvals

**How to view pending approvals**

- Go to **Approvals** in the left nav, or open the assistant (under **AI ASSISTANTS**) and look for an **Approvals** or **Pending** view. The list shows items waiting for your action.

**How to approve or reject an item**

1. Open the item from the approvals list (or from the assistant).
2. Review the proposal details and any attachments.
3. Use **Approve** or **Reject** and add a short comment or reason if required. Submit. The proposal moves to the next step or completes (approved/rejected).

**How to approve with allocation (cross-utilization)**

- When the item is a **cross-utilization** request, you may see an **allocation** step. As **HOD**: select which budget sources (projects) to use and the **amount** from each so that the total equals the requested amount; then approve. As **SPG** (strategic approver): review the allocation and approve or reject. The UI guides you to ensure total allocated equals requested amount.

### 4.3 Cross-utilization

**When it applies**

- Use **internal** when the shortfall can be covered from your **own department's** projects; the HOD of that department selects sources and amounts.
- Use **external** when budget must come from **another department**; the source department's HOD selects sources, and a **strategic approver** (e.g. SPG) must approve the cross-department transfer.

**Initiator flow: request cross-utilization**

1. While creating a proposal, when the system indicates insufficient budget, choose **cross-utilization** (internal or external as applicable).
2. For internal cross-util, you may be able to suggest projects; the HOD will confirm or change the allocation. For external, you request from another department; the source HOD and then SPG will act.
3. Submit the proposal. The cross-utilization request is created and routed to the right approvers.

**HOD flow: select budget sources and amounts**

1. Open the approval (from **Approvals** or the assistant). The request shows the **requested amount** and your department's eligible budget sources (projects).
2. Select one or more **sources** and enter the **amount** to take from each. The **total allocated** must equal the **requested amount**.
3. Save and **Approve**. If the request is external or exceeds department budget, it will then go to the strategic approver (SPG).

**SPG flow: review and approve**

1. Open the approval. You see the request and the allocation chosen by the HOD (or source HOD for external).
2. Review amounts and sources. Approve or reject. On approval, the budget is committed/transferred as configured.

**Cross-utilization and approval workflow (summary)**

| Step | Who | What happens |
|------|-----|----------------|
| **1. Initiate request** | Initiator | Raise a budgeted proposal. If requested amount > available budget, cross-utilization is triggered. Choose **internal** or **external**. **External:** HOD approves → go to Step 3. **Internal:** System shows projects with budget > INR 0; initiator chooses projects and amounts, submits to HOD. |
| **2. HOD approval** | HOD | Receives request. Can edit amounts from selected projects and approve. System checks: total selected = budget requested. If **equal** → go to Step 4. If **less** → go to Step 3. |
| **3. SPG intervention** | SPG, then HODs | Request routed to SPG SPOC. SPG selects department(s), projects, and amounts to grant; submits for approval from concerned HODs. HODs approve/reject. Initiator and SPG get notification. Budget for granting department is updated. |
| **4. Remaining levels (DoP)** | VP / EVP / Dy. CEO / CEO | SPG gets notification. Final approval by: **VP** if >5 Lacs and ≤10 Lacs; **EVP** if >10 Lacs and ≤15 Lacs; **Dy. CEO** if >15 Lacs and ≤20 Lacs; **CEO** if >20 Lacs. |
| **5. IO/WBS creation** | Initiator, Finance | After final approval, initiator gets trigger; proposal status → **IO/WBS initiated**. Initiator fills IO/WBS form and submits to Finance. IO/WBS creation is handled offline; Finance uploads the number on the platform. |

DoP = Delegation of Power. Thresholds and role names may vary by configuration.

### 4.4 Organization

- **Users** – **Organization → Users**. View, add, edit, and deactivate users. Assign users to departments and to platform and business roles. All at account level.
- **Departments** – **Organization → Departments**. View and manage departments; departments are used for budget and approval routing (e.g. HOD per department).
- **Business roles** – **Organization → Business Roles**. Define roles (e.g. HOD, SPG) and **assign users** to those roles per department. This determines who receives approval tasks.

### 4.5 Governance

- **Platform roles** – **Governance → Platform Roles**. Define and assign platform roles that control access to areas such as Organization, Audit, Integrations, and Manage Assistants. Assign roles to users so they see the right menus and actions.
- **Audit** – **Governance → Audit**. View the **audit log** of important actions (e.g. who approved what, when). Use filters or search to find events by user, date, or entity.
- **Manage Assistants** – **Governance → Manage Assistants**. High-level management of assistants (e.g. enable/disable) at account level. Detailed workflow configuration may be under **Workflows** in the left nav.

### 4.6 Integrations

- Go to **Integrations** in the left navigation to see **available integrations** (e.g. identity providers, external systems). What appears depends on your instance. Use the listed options to **configure or enable** each integration; follow the on-screen instructions or contact your admin for connection details.

---

## 5. Troubleshooting and FAQ

### Common issues

**I don't see my pending approvals.**

- Confirm you are in the correct **account**. Approvals are scoped to the account.
- Check that you are assigned the right **business role** (e.g. HOD for that department, SPG for strategic approvals). Ask your admin to verify **Organization → Business Roles**.
- Look under **Approvals** in the left nav and under the assistant for a **Pending** or **My approvals** view. If the **Approvals** menu is hidden, you may lack the platform permission; ask your admin.

**My proposal is stuck / not moving.**

- Check the proposal **status** and **workflow** view: which step it is on and who the current approver is. If it's with someone else, they need to act.
- If you are the approver, open the item and complete **Approve** or **Reject** (and any required allocation for cross-util). Ensure **total allocated = requested amount** for cross-utilization steps.
- If the workflow seems wrong or no one receives the task, contact your admin (assistant/workflow configuration or role assignment may need adjustment).

**Cross-util not covering full amount.**

- The system requires **total allocated from selected sources to equal the requested amount**. Add or adjust source lines until the total matches. If your department has insufficient budget, use **external** cross-utilization (another department) and ensure the source HOD and SPG complete their steps.

**I can't create a proposal / I don't see Create proposal.**

- Ensure you are in the correct **account**. Proposals are created in the account context.
- You need permission to create proposals in that assistant; if you don't see the button, ask your admin to check **platform** and **assistant** permissions.
- If the assistant or workflow is disabled or misconfigured, your admin may need to fix it under **Governance → Manage Assistants** or **Workflows** in the left nav.

### FAQ

**What is CapEx?**  
Capital expenditure: spending on assets or projects that provide long-term value. SynteraIQ helps you create proposals, get approvals, and manage budget and cross-utilization for such spending.

**What is cross-utilization?**  
Reallocating budget from existing projects (or departments) to cover a new proposal when there isn't enough budget in the usual place. Internal = same department; external = another department (always involves a strategic approver).

**Who is the HOD?**  
Head of Department. A business role; the person who approves proposals and cross-utilization for their department. Assigned in **Organization → Business Roles**.

**Who is the SPG?**  
Strategic Planning Group (or strategic approver). A business role for approving cross-department or large cross-utilization requests. Assigned in **Organization → Business Roles**.

**Where do I change my password?**  
If your organization uses email/password login, look for **Profile**, **Account**, or **Settings** in the app (often in the user menu). If you use SSO/LDAP, change your password in your company's identity system, not in SynteraIQ.

---

## 6. Appendix

### Glossary

| Term | Meaning |
|------|--------|
| **CapEx** | Capital expenditure; spending on long-term assets or projects. |
| **HOD** | Head of Department; business role that approves proposals and cross-utilization for a department. |
| **SPG** | Strategic Planning Group; business role that approves cross-department or strategic budget allocations. |
| **Cross-utilization** | Reallocating budget from existing projects/departments to cover a proposal's shortfall. |
| **Internal cross-utilization** | Reallocation within the same department. |
| **External cross-utilization** | Reallocation from another department; always requires strategic (SPG) approval. |
| **Assistant** | A workflow in SynteraIQ (shown under **AI ASSISTANTS**) that defines proposal types and approval steps; enabled at account level. |
| **Business role** | Role used for approval routing (e.g. HOD, SPG); assigned per department. |
| **Platform role** | Role that controls access to app areas (Organization, Governance, Audit, etc.). |
| **AOP** | Annual Operating Plan; an AOP project is often linked to budgeted proposals. |
| **DoP** | Delegation of Power; defines which role gives final approval by amount (e.g. VP for >5L–10L, EVP for >10L–15L, Dy. CEO for >15L–20L, CEO for >20L). |
| **IO/WBS** | Internal Order / Work Breakdown Structure; after final approval, the initiator submits the IO/WBS form to Finance; the number is created offline and uploaded on the platform. |

### Role–task matrix

| Role | AOP Management | Proposal Management | Approval Management | Workflow Management | User management |
|------|----------------|---------------------|---------------------|---------------------|------------------|
| **SPG Team / Asst Admin** | ✅ Full Access (Create/Upload, Edit, Delete, Export, Audit trail) | ✅ Full Access (Create/Upload, Edit, Delete, Export, Audit trail) | ✅ CRUD (Create, Read, Update, Delete) | ✅ Full access | ✅ CRUD Users |
| **Initiators (All Departments)** | ❌ View only (summary/detailed view of relevant dept) | ✅ Full Access (Create, Edit, Submit proposals) | ❌ Limited Access (View, Respond to comments, Update meeting outcome) | ❌ No Access | ❌ No Access |
| **GM / VP / EVP** | ❌ View only | ✅ View Department Proposals | ✅ Approve/Reject/Hold as per DoP | ❌ No Access | ❌ No Access |
| **Dy. CEO** | ❌ View only | ✅ View All Proposals | ✅ Approve/Reject/Hold as per matrix | ❌ No Access | ❌ No Access |
| **CEO** | ❌ View only | ✅ View All Proposals | ✅ Final Approval for >20L proposals | ❌ No Access | ❌ No Access |
| **Admin Role (IT/System)** | ✅ View all logs/actions | ✅ View all logs/actions | ✅ View all logs/actions | ✅ View all logs/actions | ✅ CRUD Users for RBAC |

**Abbreviations:** DoP = Delegation of Power; RBAC = Role-Based Access Control; AOP = Annual Operating Plan.
