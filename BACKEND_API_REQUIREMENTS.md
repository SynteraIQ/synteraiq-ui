# SynteraIQ Backend API Requirements - Demo Ready

## Overview
This document outlines all backend APIs required for the SynteraIQ UI to be production-ready for demo. The APIs are organized by user journey flow.

## Base URL
```
http://localhost:8000/api
```

## Authentication
All authenticated endpoints require JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## 🔐 1. Authentication & Account Setup

### 1.1 User Signup/Registration
```http
POST /auth/register
```
**Request:**
```json
{
  "email": "user@company.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "companyName": "Acme Corp"
}
```
**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["admin"]
  },
  "account": {
    "id": "uuid",
    "slug": "acme-corp",
    "name": "Acme Corp",
    "status": "active"
  },
  "tokens": {
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

### 1.2 User Login
```http
POST /auth/login
```
**Request:**
```json
{
  "email": "user@company.com",
  "password": "password123"
}
```
**Response:** Same as registration

### 1.3 Get Current User
```http
GET /core/accounts/auth/me
```
**Headers:** `Authorization: Bearer <token>`
**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["admin"],
    "accountId": "uuid"
  },
  "account": {
    "id": "uuid",
    "slug": "acme-corp",
    "name": "Acme Corp",
    "status": "active"
  }
}
```

### 1.4 Logout
```http
POST /auth/logout
```
**Headers:** `Authorization: Bearer <token>`

---

## 🏢 2. Account Management (AccountIQ)

### 2.1 Get Account Details
```http
GET /core/accounts/{accountId}
```
**Response:**
```json
{
  "id": "uuid",
  "slug": "acme-corp", 
  "name": "Acme Corp",
  "status": "active",
  "createdAt": "2024-01-01T00:00:00Z",
  "settings": {
    "allowUserInvitation": true,
    "domainRestriction": "@acme.com"
  }
}
```

---

## 🏗️ 3. Workspace Management

### 3.1 Get Workspaces
```http
GET /core/workspaces
```
**Response:**
```json
{
  "workspaces": [
    {
      "id": "uuid",
      "name": "Main Workspace",
      "slug": "main",
      "description": "Primary workspace for operations",
      "domains": ["finance", "hr", "operations"],
      "status": "active",
      "userCount": 25,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 1
}
```

### 3.2 Create Workspace
```http
POST /core/workspaces
```
**Request:**
```json
{
  "name": "New Workspace",
  "slug": "new-workspace",
  "description": "Workspace for new team",
  "domains": ["finance"]
}
```

---

## 🛡️ 4. ComplianceIQ APIs

### 4.1 Get Available Compliance Modules
```http
GET /core/compliance/modules
```
**Response:**
```json
{
  "modules": [
    {
      "id": "policies",
      "title": "PolicyIQ",
      "description": "Create and manage governance policies and procedures.",
      "href": "/account/compliance/policies",
      "status": "Active",
      "available": true,
      "adminOnly": false
    },
    {
      "id": "roles",
      "title": "RoleIQ", 
      "description": "Create and manage roles with domain-specific permissions.",
      "href": "/account/compliance/roles",
      "status": "Active",
      "available": true,
      "adminOnly": false
    },
    {
      "id": "users",
      "title": "UsersIQ",
      "description": "Manage users, invitations, and user profiles.",
      "href": "/account/compliance/users", 
      "status": "Active",
      "available": true,
      "adminOnly": false
    },
    {
      "id": "departments",
      "title": "DepartmentsIQ",
      "description": "Organization structure and department management.",
      "href": "/account/compliance/departments",
      "status": "Active", 
      "available": true,
      "adminOnly": true
    },
    {
      "id": "permissions",
      "title": "PermissionsIQ",
      "description": "View and configure granular access permissions.",
      "href": "/account/compliance/permissions",
      "status": "Active",
      "available": true,
      "adminOnly": false
    },
    {
      "id": "audit",
      "title": "AuditIQ",
      "description": "Track user activities and compliance reporting.",
      "href": "/account/compliance/audit",
      "status": "Active",
      "available": true,
      "adminOnly": false
    }
  ]
}
```

### 4.2 Policies Management

#### Get Policies
```http
GET /core/compliance/policies?page=1&limit=50&search=privacy&category=Security&status=active
```
**Response:**
```json
{
  "policies": [
    {
      "id": "uuid",
      "title": "Data Privacy & Protection Policy",
      "category": "Data Governance",
      "description": "Guidelines for handling personal and sensitive data",
      "status": "active",
      "version": "2.1",
      "lastReviewed": "2024-02-15",
      "nextReview": "2024-08-15", 
      "owner": "Sarah Johnson",
      "approvedBy": "John Smith",
      "affectedUsers": 85,
      "canEdit": true
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 50
}
```

#### Create Policy
```http
POST /core/compliance/policies
```
**Request:**
```json
{
  "title": "New Security Policy",
  "category": "Security",
  "description": "Guidelines for security procedures",
  "content": "Policy content here..."
}
```

#### Update Policy
```http
PUT /core/compliance/policies/{policyId}
```

#### Delete Policy
```http
DELETE /core/compliance/policies/{policyId}
```

### 4.3 User Management

#### Get Users
```http
GET /core/compliance/users?page=1&limit=50&search=john&role=admin&status=active
```
**Response:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "john@acme.com",
      "firstName": "John",
      "lastName": "Doe", 
      "roles": ["admin", "finance_user"],
      "status": "active",
      "lastLogin": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 50
}
```

#### Invite User
```http
POST /core/compliance/users
```
**Request:**
```json
{
  "email": "newuser@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "roles": ["finance_user"],
  "departmentId": "uuid"
}
```

#### Update User
```http
PUT /core/compliance/users/{userId}
```

#### Assign Roles to User
```http
PUT /core/compliance/users/{userId}/roles
```
**Request:**
```json
{
  "roleIds": ["role1", "role2"]
}
```

### 4.4 Role Management

#### Get Roles
```http
GET /core/compliance/roles
```
**Response:**
```json
{
  "roles": [
    {
      "id": "uuid",
      "name": "Finance Admin",
      "description": "Full access to finance domain",
      "permissions": ["finance.read", "finance.write", "capex.approve"],
      "userCount": 5,
      "isSystem": false,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 10
}
```

#### Create Role
```http
POST /core/compliance/roles
```
**Request:**
```json
{
  "name": "HR Manager",
  "description": "Human resources management role",
  "permissions": ["hr.read", "hr.write", "user.invite"]
}
```

### 4.5 Permissions
```http
GET /core/compliance/permissions
```
**Response:**
```json
{
  "permissions": [
    {
      "id": "finance.read",
      "module": "finance",
      "action": "read",
      "resource": "*",
      "description": "Read access to finance data"
    },
    {
      "id": "capex.approve",
      "module": "capex",
      "action": "approve", 
      "resource": "proposals",
      "description": "Approve CapEx proposals"
    }
  ]
}
```

---

## 💰 5. Finance/CapEx APIs

### 5.1 AOP (Annual Operating Plan) Management

#### Upload AOP File
```http
POST /finance/capex/aop/upload
```
**Request:** Multipart form data with Excel file
**Response:**
```json
{
  "id": "uuid",
  "fileName": "AOP_2024.xlsx",
  "status": "processing",
  "uploadedAt": "2024-01-01T00:00:00Z",
  "processedRows": 0,
  "totalRows": 1500
}
```

#### Get AOP Uploads
```http
GET /finance/capex/aop/uploads
```
**Response:**
```json
{
  "uploads": [
    {
      "id": "uuid",
      "fileName": "AOP_2024.xlsx", 
      "status": "completed",
      "uploadedAt": "2024-01-01T00:00:00Z",
      "processedRows": 1500,
      "totalRows": 1500,
      "projects": 45
    }
  ],
  "total": 5
}
```

### 5.2 Project Management

#### Get Projects
```http
GET /finance/capex/projects?page=1&limit=20&search=server&status=active
```
**Response:**
```json
{
  "projects": [
    {
      "id": "uuid",
      "projectCode": "PROJ-2024-001",
      "title": "Server Infrastructure Upgrade",
      "description": "Upgrade data center servers",
      "department": "IT",
      "budgetAllocated": 500000,
      "budgetSpent": 125000,
      "status": "active",
      "startDate": "2024-01-01",
      "endDate": "2024-12-31",
      "owner": "John Smith",
      "proposals": 3
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20
}
```

### 5.3 Proposal Management

#### Get Proposals
```http
GET /finance/capex/proposals?page=1&limit=20&status=pending&project=uuid
```
**Response:**
```json
{
  "proposals": [
    {
      "id": "uuid",
      "title": "New Database Server",
      "description": "High-performance database server for analytics",
      "projectId": "uuid",
      "projectCode": "PROJ-2024-001", 
      "requestedAmount": 75000,
      "justification": "Current server at capacity",
      "status": "pending_review",
      "priority": "high",
      "requestedBy": "Jane Doe",
      "submittedAt": "2024-01-15T10:00:00Z",
      "requiredBy": "2024-03-01",
      "attachments": ["spec_sheet.pdf"],
      "workflowStatus": {
        "currentStep": "technical_review",
        "completedSteps": ["submitted", "initial_review"],
        "pendingSteps": ["technical_review", "finance_approval", "final_approval"]
      }
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 20
}
```

#### Create Proposal
```http
POST /finance/capex/proposals
```
**Request:**
```json
{
  "title": "New Equipment Purchase",
  "description": "Purchase new manufacturing equipment",
  "projectId": "uuid",
  "requestedAmount": 125000,
  "justification": "Current equipment showing signs of wear",
  "priority": "medium",
  "requiredBy": "2024-06-01",
  "attachments": ["quote.pdf"]
}
```

#### Update Proposal
```http
PUT /finance/capex/proposals/{proposalId}
```

### 5.4 Approvals Management

#### Get Approvals Queue
```http
GET /finance/capex/approvals?status=pending&assignedTo=me
```
**Response:**
```json
{
  "approvals": [
    {
      "id": "uuid",
      "proposalId": "uuid",
      "proposalTitle": "Database Server Purchase",
      "requestedAmount": 75000,
      "priority": "high",
      "submittedBy": "Jane Doe",
      "submittedAt": "2024-01-15T10:00:00Z", 
      "assignedTo": "John Manager",
      "status": "pending",
      "level": "finance_approval",
      "dueDate": "2024-01-20T17:00:00Z",
      "comments": []
    }
  ],
  "total": 8
}
```

#### Approve/Reject Proposal
```http
POST /finance/capex/approvals/{approvalId}/decision
```
**Request:**
```json
{
  "decision": "approved", // or "rejected"
  "comment": "Approved based on business justification",
  "conditions": ["Must use preferred vendor", "Complete by Q2"]
}
```

---

## 📊 6. Analytics & Reporting

### 6.1 Dashboard Stats
```http
GET /analytics/dashboard/stats
```
**Response:**
```json
{
  "finance": {
    "totalBudget": 5000000,
    "budgetSpent": 1250000,
    "budgetRemaining": 3750000,
    "activeProjects": 45,
    "pendingProposals": 25,
    "pendingApprovals": 8
  },
  "compliance": {
    "totalPolicies": 15,
    "activePolicies": 12,
    "pendingReviews": 3,
    "totalUsers": 125,
    "totalRoles": 8
  }
}
```

---

## 🔄 7. Workflow Management

### 7.1 Get Workflow Status
```http
GET /workflow/proposals/{proposalId}/status
```
**Response:**
```json
{
  "proposalId": "uuid",
  "currentStep": "finance_review",
  "status": "in_progress",
  "steps": [
    {
      "id": "submitted",
      "name": "Submitted",
      "status": "completed",
      "completedAt": "2024-01-15T10:00:00Z",
      "assignedTo": "System"
    },
    {
      "id": "initial_review", 
      "name": "Initial Review",
      "status": "completed",
      "completedAt": "2024-01-16T14:30:00Z",
      "assignedTo": "Jane Reviewer",
      "comment": "Documentation complete"
    },
    {
      "id": "finance_review",
      "name": "Finance Review", 
      "status": "in_progress",
      "assignedTo": "John Finance",
      "dueDate": "2024-01-20T17:00:00Z"
    },
    {
      "id": "final_approval",
      "name": "Final Approval",
      "status": "pending", 
      "assignedTo": "CEO"
    }
  ]
}
```

---

## 🚀 8. Demo-Specific Test Data

### 8.1 Seed Data Required

**Account:**
- Slug: `acme-corp`
- Name: `Acme Corporation`

**Users:**
1. Admin User: `admin@acme.com` (password: `demo123`)
2. Finance User: `finance@acme.com` (password: `demo123`)  
3. Manager: `manager@acme.com` (password: `demo123`)

**Sample Projects:**
1. Server Infrastructure Upgrade - $500K budget
2. Office Renovation - $200K budget
3. Software Licenses - $150K budget

**Sample Proposals:**
1. New Database Server - $75K (pending approval)
2. Conference Room Equipment - $25K (approved)
3. Security System Upgrade - $45K (in review)

**Sample Policies:**
1. Data Privacy Policy (active)
2. Financial Controls Policy (active)
3. IT Security Policy (pending review)

---

## 🔧 9. Error Responses

All APIs should return consistent error format:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": {
      "email": "Email is required",
      "amount": "Amount must be positive"
    }
  }
}
```

**Common HTTP Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `422` - Unprocessable Entity (business logic errors)
- `500` - Internal Server Error

---

## 🎯 10. Demo Flow Priority

**Critical for Demo (Phase 1):**
1. ✅ Authentication (login/signup)
2. ✅ User profile (/auth/me)  
3. ✅ Compliance modules listing
4. ✅ Policies CRUD
5. ✅ Basic project/proposal listing
6. ✅ Approval workflow

**Nice to Have (Phase 2):**
1. File upload for AOP
2. Advanced analytics
3. User management (invite/roles)
4. Detailed workflow tracking

This document provides the complete backend API specification needed to make SynteraIQ production-ready for demo!