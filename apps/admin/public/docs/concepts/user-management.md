---
title: "User management"
order: 2
---

# User management

User management in SynteraIQ controls **who can sign in** and **what they can do** (create proposals, approve, manage the organization). This page explains how access works and where admins manage users.

## How users get access

- **Users must be created by an administrator** before they can sign in. There is no self-service signup: an admin adds each user in **ORGANIZATION → Users** and assigns the right roles and departments.
- **Login:** Users sign in with **email and password** (set by the admin or changed by the user if allowed), or with **LDAP** if your organization uses a corporate directory. With LDAP, the directory verifies the password; the user must still exist in SynteraIQ—if not, they see a message to contact their administrator.
- After sign-in, users work in the context of an **account**. Access to assistants (under **AI ASSISTANTS**), approvals, and admin areas depends on the **platform roles** and **business roles** assigned to them.

## Who manages users

- Administrators with access to **ORGANIZATION** (via a platform role that includes user management) can:
  - **Add users** – Create a user with email and name, and optionally set a temporary password.
  - **Edit users** – Update name, assign or change departments, and assign platform and business roles.
  - **Deactivate users** – Remove sign-in access without deleting history.

## Where to manage users

| Task | Where |
|------|--------|
| View, add, edit, deactivate users | **ORGANIZATION → Users** in the left nav |
| Manage departments (used for approval routing and budget) | **ORGANIZATION → Departments** |
| Define and assign business roles (e.g. HOD, SPG) per department | **ORGANIZATION → Business Roles** |
| Define and assign platform roles (access to ORGANIZATION, GOVERNANCE, Audit, etc.) | **GOVERNANCE → Platform Roles** |

## What to set for each user

- **Email or Employee ID** – Required; used for sign-in and notifications. You can enter a full email address or an employee/user ID. When the corporate directory (LDAP) is configured, the system may resolve the ID to an email; creation is allowed without LDAP—the value you enter is stored as the sign-in identifier.
- **Name** – First and last name for display.
- **Departments** – Which department(s) the user belongs to; used for budget and approval routing (e.g. HOD for that department).
- **Platform role(s)** – What areas of the app they can open (e.g. ORGANIZATION, GOVERNANCE, Audit, Approvals).
- **Business role(s) per department** – What approval steps they get in assistants (e.g. HOD, SPG, Finance Manager). Assigned via **ORGANIZATION → Business Roles**.

Users who will create or approve proposals need both the right **platform** access (e.g. to open the assistant and Approvals) and the right **business** roles and departments so workflows route to them correctly.

## First-time users

If someone does not have an account yet, they should contact your SynteraIQ or IT administrator. The admin will create their user, assign departments and roles, and provide login instructions (email/password or LDAP). Until the user exists in SynteraIQ, they cannot sign in—including with LDAP.

For more on roles and permissions, see [Roles and permissions](/docs/concepts/roles-permissions). For assistant-specific setup, see [Users, roles, and departments](/docs/capex-playbook/users-roles-departments).
