# Synteraiq Platform Architecture

## Overview

The Synteraiq platform is built with a **Next.js frontend** and **FastAPI backend**, implementing a compreh
ensive multi-tenant architecture scoped by **Account**, **Organization**, and **Assistant**.

## Architecture Components

### Frontend (Next.js)

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React Context for tenant management
- **API Integration**: Direct calls to FastAPI backend

### Backend (FastAPI)

- **Framework**: FastAPI with Python
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: OAuth2 with session management
- **Multi-tenancy**: Middleware-based tenant detection
- **API Documentation**: Auto-generated OpenAPI/Swagger

## Multi-Tenant Scoping Hierarchy

```
Account (Top-level tenant)
├── Organization (Business unit within account)
│   ├── User (Belongs to org + account)
│   └── Assistant (AI assistant scoped to org)
└── Assistant (Account-level AI assistant)
```

### 1. Account Level

- **Purpose**: Top-level tenant isolation
- **Identifier**: Globally unique slug (e.g., "gmr", "synteraiq-demo")
- **Scope**: Complete data isolation between accounts
- **Examples**: GMR Group, Beezops Demo

### 2. Organization Level

- **Purpose**: Business unit within an account
- **Identifier**: Organization ID within account
- **Scope**: Users and resources within organization
- **Default**: One default organization per account

### 3. Assistant Level

- **Purpose**: AI assistants with specific scoping
- **Types**:
  - Account-scoped: Available across all organizations
  - Organization-scoped: Limited to specific organization
- **Configuration**: JSON-based assistant configuration

## Data Flow & Scoping

### Frontend → Backend Communication

```typescript
// Frontend API call
const response = await apiRequest(
  `${API_CONFIG.ENDPOINTS.ACCOUNTS.GET_BY_SLUG}/${tenantSlug}`
);

// Backend automatically scopes by:
// 1. Account (from subdomain/headers)
// 2. Organization (from user context)
// 3. Assistant (from request context)
```

### Backend Middleware Chain

```python
# 1. Tenant Middleware
app.add_middleware(TenantMiddleware, default_account_slug="gmr")

# 2. Authentication Middleware
@app.middleware("http")
async def auth_middleware(request: Request, call_next):
    # Extract user and organization context
    pass

# 3. Request Processing
# All data automatically scoped to current tenant
```

## API Endpoint Structure

### Account Management

```typescript
ACCOUNTS: {
  GET_BY_SLUG: '/accounts/{slug}',
  ORGANIZATIONS: '/organizations',
  USERS: '/users',
  ASSISTANTS: '/assistants'
}
```

### Admin Operations

```typescript
ADMIN: {
  SCHEMAS: '/admin/schemas',
  FIELD_TYPES: '/admin/schemas/field-types/list',
  VALIDATION_RULES: '/admin/schemas/validation-rules/list',
  MODULES: '/admin/schemas/modules/list'
}
```

### Business Operations

```typescript
CAPEX: {
  UPLOAD: '/capex/upload',
  PROPOSALS: '/capex/proposals',
  APPROVALS: '/capex/approvals',
  AOP_PLANS: '/capex/aop-plans'
}

OPEX: {
  UPLOAD: '/opex/upload',
  EXPENSES: '/opex/expenses',
  BUDGETS: '/opex/budgets'
}
```

## Tenant Detection & Routing

### Development Environment

- **Port-based routing**: `localhost:3001` → GMR, `localhost:3002` → Beezops Demo
- **Default**: `localhost:5001` → GMR (backend)

### Production Environment

- **Subdomain routing**: `gmr.synteraiq.com` → GMR account
- **Default domain**: `synteraiq.com` → Default account

### Frontend Tenant Context

```typescript
// Automatic tenant detection
const tenantSlug = window.location.hostname.split(".")[0];
// or from localStorage in development
const storedTenant = localStorage.getItem("currentTenant");
```

## Security & Data Isolation

### Authentication Flow

1. **OAuth2 Login**: Microsoft OAuth integration
2. **Session Management**: Secure session cookies
3. **Role-based Access**: User roles (SUPER_ADMIN, ORG_ADMIN, USER)
4. **Tenant Scoping**: All data automatically scoped to user's account/org

### Data Isolation Guarantees

- **Account Level**: Complete isolation between different accounts
- **Organization Level**: Users can only access their organization's data
- **Assistant Level**: AI assistants respect their scoping boundaries

## Development Workflow

### Frontend Development

```bash
cd synteraiq-ui
npm install
npm run dev
# Access at http://localhost:3000
```

### Backend Development

```bash
cd capex-enterprise-agent
python -m uvicorn app.main:app --reload --port 5001
# API docs at http://localhost:5001/docs
```

### Database Management

```bash
# Initialize database
python -m app.db.init_db

# Initialize multi-tenant structure
python -m app.db.init_multi_tenant
```

## Key Features

### Schema Management

- **Dynamic Schemas**: Admin interface for managing upload schemas
- **Field Validation**: Type validation, custom rules, transformations
- **Module Support**: CapEx, OpEx, and other business modules

### AI Assistant Integration

- **Scoped Assistants**: Account and organization-level AI assistants
- **Configuration**: JSON-based assistant configuration
- **Context Awareness**: Assistants understand tenant context

### File Upload System

- **Multi-format Support**: Excel, CSV, JSON uploads
- **Schema Validation**: Real-time validation against defined schemas
- **Metadata Tracking**: Upload history and assistant involvement

## Deployment Architecture

### Frontend Deployment

- **Platform**: Vercel/Netlify or containerized
- **Environment**: Production builds with environment variables
- **CDN**: Static asset optimization

### Backend Deployment

- **Platform**: Docker containers or cloud functions
- **Database**: Managed PostgreSQL service
- **Scaling**: Horizontal scaling with load balancers

### Multi-Tenant Deployment

- **Subdomain Routing**: DNS configuration for tenant subdomains
- **SSL Certificates**: Wildcard certificates for subdomains
- **Monitoring**: Tenant-aware logging and metrics

## Best Practices

### Frontend

- **Type Safety**: Full TypeScript implementation
- **Component Reusability**: Shared UI components
- **Error Handling**: Comprehensive error boundaries
- **Performance**: Code splitting and lazy loading

### Backend

- **API Design**: RESTful endpoints with consistent patterns
- **Validation**: Pydantic models for request/response validation
- **Error Handling**: Structured error responses
- **Logging**: Tenant-aware logging for debugging

### Security

- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content Security Policy headers
- **CORS Configuration**: Proper cross-origin settings

## Monitoring & Observability

### Tenant Metrics

- **Usage Tracking**: Per-tenant usage statistics
- **Performance Monitoring**: Tenant-specific performance metrics
- **Error Tracking**: Tenant-aware error reporting

### Health Checks

- **API Health**: `/health` endpoint for monitoring
- **Database Connectivity**: Connection pool monitoring
- **Tenant Status**: Account and organization status checks

## Future Enhancements

### Planned Features

- **Real-time Updates**: WebSocket integration for live updates
- **Advanced Analytics**: Tenant-specific analytics dashboard
- **API Rate Limiting**: Per-tenant rate limiting
- **Backup & Recovery**: Tenant-specific backup strategies

### Scalability Considerations

- **Database Sharding**: Horizontal database scaling
- **Microservices**: Service decomposition for better scaling
- **Caching**: Redis-based caching for performance
- **CDN Integration**: Global content delivery optimization
