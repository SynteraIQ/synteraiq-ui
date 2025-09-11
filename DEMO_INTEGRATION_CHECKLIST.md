# SynteraIQ Demo Integration Checklist

## 🎯 Demo Objective
Showcase a complete enterprise compliance and CapEx management platform with:
- Multi-tenant account management
- Role-based access control  
- Policy management
- CapEx proposal workflow
- Real-time approvals

---

## 📋 Pre-Demo Backend Integration Checklist

### ✅ **Phase 1: Critical APIs (Must Have)**

#### Authentication & Account Setup
- [ ] `POST /auth/register` - User signup with company
- [ ] `POST /auth/login` - User authentication  
- [ ] `GET /core/accounts/auth/me` - Get current user profile
- [ ] `POST /auth/logout` - User logout

#### ComplianceIQ Core
- [ ] `GET /core/compliance/modules` - Available modules per user role
- [ ] `GET /core/compliance/policies` - Policies with search/filter
- [ ] `POST /core/compliance/policies` - Create new policy
- [ ] `PUT /core/compliance/policies/{id}` - Update policy
- [ ] `DELETE /core/compliance/policies/{id}` - Delete policy

#### CapEx Management  
- [ ] `GET /finance/capex/projects` - Project listing with budgets
- [ ] `GET /finance/capex/proposals` - Proposal listing with status
- [ ] `POST /finance/capex/proposals` - Create proposal
- [ ] `PUT /finance/capex/proposals/{id}` - Update proposal

#### Approval Workflow
- [ ] `GET /finance/capex/approvals` - Pending approvals queue
- [ ] `POST /finance/capex/approvals/{id}/decision` - Approve/reject
- [ ] `GET /workflow/proposals/{id}/status` - Workflow tracking

### 🔄 **Phase 2: Enhanced Features (Nice to Have)**

#### User & Role Management
- [ ] `GET /core/compliance/users` - User management
- [ ] `POST /core/compliance/users` - Invite users
- [ ] `GET /core/compliance/roles` - Role management
- [ ] `POST /core/compliance/roles` - Create roles

#### Analytics & Reporting
- [ ] `GET /analytics/dashboard/stats` - Dashboard metrics
- [ ] `GET /finance/capex/aop/uploads` - AOP file uploads

---

## 🎬 Demo User Journey

### **Act 1: Account Setup & Login (2 minutes)**

1. **Company Signup**
   - Visit signup page
   - Enter: `demo@acme.com`, `Demo User`, `Acme Corporation`  
   - Account created with slug: `acme-corp`
   - Auto-login with admin role

2. **First Login Experience**
   - Redirect to: `/acme-corp/account` (AccountIQ)
   - Show 6 modules: WorkspaceIQ, ComplianceIQ, TeamIQ, etc.
   - Navigate to ComplianceIQ

### **Act 2: ComplianceIQ Showcase (3 minutes)**

3. **PolicyIQ Management**
   - Navigate: `/acme-corp/account/compliance/policies`
   - Show existing policies: Data Privacy, Financial Controls, IT Security
   - **Create new policy**: "Remote Work Policy"
   - **Edit existing policy**: Update Data Privacy policy status
   - **Show role-based access**: Different views for admin vs operator

4. **User & Role Management** 
   - Navigate: `/acme-corp/account/compliance/users`
   - Show user list with roles
   - **Invite new user**: `finance@acme.com` with Finance role
   - **Assign roles**: Add CapEx Approver role to manager

### **Act 3: CapEx Workflow Demo (4 minutes)**

5. **Project Overview**
   - Navigate: `/acme-corp/finance/capex/projects` 
   - Show projects: Server Upgrade ($500K), Office Renovation ($200K)
   - **Budget tracking**: Visual progress bars, spent vs allocated

6. **Proposal Creation**
   - Navigate: `/acme-corp/finance/capex/proposals`
   - **Create proposal**: "New Database Server" - $75K
   - Fill form: Project, amount, justification, required date
   - **Submit for approval**

7. **Approval Workflow**
   - Navigate: `/acme-corp/finance/capex/approvals`
   - Show pending approvals queue
   - **Approve proposal** with comments
   - **Track workflow**: Show step-by-step progress
   - **Real-time updates**: Status changes immediately

### **Act 4: Intelligence Features (1 minute)**

8. **AI Chat Integration**
   - Use IQ Panel chat: "What's my CapEx budget status?"
   - Show contextual responses based on user data
   - **Ask about policies**: "What's our data retention policy?"

---

## 🧪 Test Data Setup

### **Accounts**
```json
{
  "slug": "acme-corp",
  "name": "Acme Corporation", 
  "status": "active"
}
```

### **Users**
```json
[
  {
    "email": "admin@acme.com",
    "name": "Admin User",
    "roles": ["admin"],
    "password": "demo123"
  },
  {
    "email": "finance@acme.com", 
    "name": "Finance Manager",
    "roles": ["finance_user", "approver"],
    "password": "demo123"
  },
  {
    "email": "operator@acme.com",
    "name": "Regular User", 
    "roles": ["operator"],
    "password": "demo123"
  }
]
```

### **Sample Projects**
```json
[
  {
    "code": "PROJ-2024-001",
    "title": "Server Infrastructure Upgrade",
    "budget": 500000,
    "spent": 125000,
    "status": "active",
    "department": "IT"
  },
  {
    "code": "PROJ-2024-002", 
    "title": "Office Renovation",
    "budget": 200000,
    "spent": 45000,
    "status": "active",
    "department": "Facilities"  
  }
]
```

### **Sample Proposals**
```json
[
  {
    "title": "Database Server Purchase",
    "amount": 75000,
    "status": "pending_review",
    "priority": "high",
    "projectId": "PROJ-2024-001"
  },
  {
    "title": "Conference Room Equipment", 
    "amount": 25000,
    "status": "approved",
    "priority": "medium",
    "projectId": "PROJ-2024-002"
  }
]
```

### **Sample Policies**
```json
[
  {
    "title": "Data Privacy & Protection Policy",
    "category": "Data Governance", 
    "status": "active",
    "version": "2.1"
  },
  {
    "title": "Financial Controls Policy",
    "category": "Finance",
    "status": "active", 
    "version": "1.5"
  },
  {
    "title": "IT Security Policy",
    "category": "Security",
    "status": "pending_review",
    "version": "3.0"
  }
]
```

---

## 🚀 Deployment Checklist

### **Backend Requirements**
- [ ] Python FastAPI server running on port 8000
- [ ] PostgreSQL database with seed data
- [ ] JWT authentication configured
- [ ] CORS enabled for `http://localhost:3001`

### **Frontend Configuration**
- [ ] Environment variable: `NEXT_PUBLIC_USE_MOCK_DATA=false`
- [ ] API base URL: `http://localhost:8000/api`
- [ ] Next.js app running on port 3001

### **Demo Environment**
- [ ] Clean browser session (no cached data)
- [ ] Database reset to clean state
- [ ] Sample data loaded
- [ ] Both servers running and healthy

---

## 🎪 Demo Script (9-minute flow)

### **Opening (30 seconds)**
> "Today I'll show you SynteraIQ - an intelligent platform that transforms how enterprises manage compliance and capital expenditure workflows."

### **Account Setup (30 seconds)**  
> "Let's start by creating an account for Acme Corporation..."
- Quick signup → Auto-redirect to AccountIQ

### **ComplianceIQ (3 minutes)**
> "First, let's explore ComplianceIQ - our governance and compliance hub..."
- Show module overview
- Create/edit policies  
- Demonstrate role-based access

### **CapEx Workflow (4 minutes)**
> "Now let's see how CapEx proposals flow through our intelligent approval system..."
- Show projects with budget tracking
- Create new proposal
- Approve with workflow tracking
- Real-time status updates

### **Intelligence Layer (1 minute)**
> "What makes this powerful is our AI that understands your business context..."
- Ask contextual questions in chat
- Show intelligent responses

### **Closing (30 seconds)**
> "SynteraIQ brings together compliance, finance, and intelligent automation in one unified platform."

---

## ⚡ Quick Start Commands

### **Backend Startup**
```bash
# Start backend with demo data
cd synteraiq-engine
python main.py --demo-data
# Server: http://localhost:8000
```

### **Frontend Startup**  
```bash
# Start frontend in production mode
cd synteraiq-ui/apps/admin
NEXT_PUBLIC_USE_MOCK_DATA=false npm run dev
# App: http://localhost:3001
```

### **Demo Reset**
```bash
# Reset demo data between runs
curl -X POST http://localhost:8000/api/demo/reset
```

---

## 🔍 Demo Success Criteria

### **Technical**
- [ ] All API calls succeed (no 500 errors)
- [ ] Real-time updates work smoothly  
- [ ] Loading states appear briefly
- [ ] No UI crashes or freezes
- [ ] Responsive design works on projected screen

### **Business**
- [ ] Complete user journey flows naturally
- [ ] Role-based access clearly demonstrated
- [ ] Workflow approvals show business value
- [ ] Intelligence features impress audience
- [ ] Platform appears production-ready

### **Presentation**
- [ ] Demo completes in 9 minutes
- [ ] No technical fumbles
- [ ] Clear business value proposition  
- [ ] Audience questions answered confidently
- [ ] Next steps clearly defined

**🎯 This checklist ensures a flawless demo that showcases SynteraIQ's enterprise capabilities!**