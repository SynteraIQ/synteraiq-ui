# Synteraiq Platform Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SYNTERAIQ PLATFORM                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │   FRONTEND      │                    │    BACKEND      │                │
│  │   (Next.js)     │◄──────────────────►│   (FastAPI)     │                │
│  │                 │                    │                 │                │
│  │ • TypeScript    │                    │ • Python        │                │
│  │ • Tailwind CSS  │                    │ • SQLAlchemy    │                │
│  │ • shadcn/ui     │                    │ • PostgreSQL    │                │
│  │ • React Context │                    │ • OAuth2        │                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Multi-Tenant Scoping Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ACCOUNT LEVEL                                  │
│                           (Top-level Tenant)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │   GMR GROUP     │                    │ SYNTERAIQ DEMO  │                │
│  │   (Account)     │                    │   (Account)     │                │
│  │                 │                    │                 │                │
│  │ ┌─────────────┐ │                    │ ┌─────────────┐ │                │
│  │ │Organization │ │                    │ │Organization │ │                │
│  │ │  (Default)  │ │                    │ │  (Default)  │ │                │
│  │ │             │ │                    │ │             │ │                │
│  │ │ ┌─────────┐ │ │                    │ │ ┌─────────┐ │ │                │
│  │ │ │  Users  │ │ │                    │ │ │  Users  │ │ │                │
│  │ │ └─────────┘ │ │                    │ │ └─────────┘ │ │                │
│  │ │             │ │                    │ │             │ │                │
│  │ │ ┌─────────┐ │ │                    │ │ ┌─────────┐ │ │                │
│  │ │ │Assistant│ │ │                    │ │ │Assistant│ │ │                │
│  │ │ │(Org)    │ │ │                    │ │ │(Org)    │ │ │                │
│  │ │ └─────────┘ │ │                    │ │ └─────────┘ │ │                │
│  │ └─────────────┘ │                    │ └─────────────┘ │                │
│  │                 │                    │                 │                │
│  │ ┌─────────────┐ │                    │ ┌─────────────┐ │                │
│  │ │Assistant    │ │                    │ │Assistant    │ │                │
│  │ │(Account)    │ │                    │ │(Account)    │ │                │
│  │ └─────────────┘ │                    │ └─────────────┘ │                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   FRONTEND      │    │   BACKEND       │    │   DATABASE      │
│   (Next.js)     │    │   (FastAPI)     │    │  (PostgreSQL)   │
│                 │    │                 │    │                 │
│ 1. User Login   │───►│ 2. OAuth Auth   │───►│ 3. User Store   │
│                 │    │                 │    │                 │
│ 4. API Request  │───►│ 5. Tenant       │───►│ 6. Scoped Query │
│    (with slug)  │    │    Middleware   │    │                 │
│                 │    │                 │    │                 │
│ 7. UI Update    │◄───│ 8. Scoped       │◄───│ 9. Tenant Data  │
│                 │    │    Response     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## API Endpoint Structure

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API ENDPOINTS                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ACCOUNT MANAGEMENT                    ADMIN OPERATIONS                     │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │ /accounts/      │                    │ /admin/         │                │
│  │   {slug}        │                    │   schemas       │                │
│  │   organizations │                    │   field-types   │                │
│  │   users         │                    │   validation    │                │
│  │   assistants    │                    │   modules       │                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
│  BUSINESS OPERATIONS                                                     │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │ /capex/         │                    │ /opex/          │                │
│  │   upload        │                    │   upload        │                │
│  │   proposals     │                    │   expenses      │                │
│  │   approvals     │                    │   budgets       │                │
│  │   aop-plans     │                    │                 │                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Security & Isolation Layers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SECURITY LAYERS                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐        │
│  │   FRONTEND      │    │   BACKEND       │    │   DATABASE      │        │
│  │   SECURITY      │    │   SECURITY      │    │   SECURITY      │        │
│  │                 │    │                 │    │                 │        │
│  │ • HTTPS Only    │    │ • OAuth2 Auth   │    │ • Row-Level     │        │
│  │ • CSP Headers   │    │ • Session Mgmt  │    │   Security      │        │
│  │ • Input Val.    │    │ • Role-Based    │    │ • Tenant        │        │
│  │ • XSS Protection│    │   Access Control│    │   Isolation     │        │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Development Environment Setup

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        DEVELOPMENT ENVIRONMENT                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │   FRONTEND      │                    │   BACKEND       │                │
│  │   localhost:3000│◄──────────────────►│ localhost:5001  │                │
│  │                 │                    │                 │                │
│  │ • Next.js Dev   │                    │ • FastAPI Dev   │                │
│  │ • Hot Reload    │                    │ • Auto Reload   │                │
│  │ • TypeScript    │                    │ • Swagger Docs  │                │
│  │ • Tailwind CSS  │                    │ • SQLAlchemy    │                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
│  ┌─────────────────┐                    ┌─────────────────┐                │
│  │   DATABASE      │                    │   MONITORING    │                │
│  │   localhost:5432│                    │                 │                │
│  │                 │                    │ • API Health    │                │
│  │ • PostgreSQL    │                    │ • Tenant Logs   │                │
│  │ • Multi-tenant  │                    │ • Performance   │                │
│  │ • Test Data     │                    │ • Error Tracking│                │
│  └─────────────────┘                    └─────────────────┘                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Key Integration Points

### 1. Tenant Context Flow
```
Frontend Context → API Request → Backend Middleware → Database Query
     ↓                ↓              ↓                ↓
Tenant Slug → Account Detection → User Context → Scoped Data
```

### 2. Authentication Flow
```
OAuth Login → Session Creation → Role Assignment → Permission Check
     ↓              ↓              ↓              ↓
Microsoft → Secure Cookie → User Roles → API Access
```

### 3. Data Isolation Flow
```
Request → Tenant Detection → Organization Context → Scoped Response
   ↓            ↓                ↓                ↓
API Call → Subdomain/Header → User Org → Filtered Data
```

## Scalability Considerations

### Horizontal Scaling
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   Frontend      │    │   Backend       │
│                 │    │   Instances     │    │   Instances     │
│ • Route by      │───►│ • Next.js       │───►│ • FastAPI       │
│   subdomain     │    │ • Static Assets │    │ • API Services  │
│ • SSL Term.     │    │ • CDN Cached    │    │ • Session Store │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Database Scaling
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Application   │    │   Connection    │    │   Database      │
│   Layer         │    │   Pool          │    │   Cluster       │
│                 │    │                 │    │                 │
│ • API Gateway   │───►│ • Connection    │───►│ • Primary DB    │
│ • Rate Limiting │    │   Management    │    │ • Read Replicas │
│ • Caching       │    │ • Load Balancing│    │ • Sharding      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
``` 