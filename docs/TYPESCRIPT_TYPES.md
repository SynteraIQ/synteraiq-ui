# TypeScript Types Generation Guide

## Overview
This document explains how to generate and use TypeScript types from the SynteraIQ Engine OpenAPI specification.

## Prerequisites
- Backend server running at `http://localhost:8000` (or your API URL)
- Node.js and npm installed
- Access to both repositories:
  - Backend: `synteraiq-engine`
  - Frontend: `synteraiq-ui`

## Generating Types

### Quick Generation
```bash
# From synteraiq-ui directory
cd synteraiq-ui
./scripts/generate-all-types.sh

# Or with custom API URL
./scripts/generate-all-types.sh https://your-api-url.com
```

### What Gets Generated
1. **Central API Types**: `apps/admin/src/types/api.generated.ts`
   - Complete OpenAPI schema types
   - All paths, operations, and components

2. **Feature-Specific Types**:
   - Auth: `apps/admin/src/features/auth/model/generated-types.ts`
   - Proposals: `apps/admin/src/features/proposals/model/generated-types.ts`
   - Projects: `apps/admin/src/features/projects/model/generated-types.ts`
   - AOP: `apps/admin/src/features/aop/model/generated-types.ts`
   - Approvals: `apps/admin/src/features/approvals/model/generated-types.ts`

3. **Type Helpers**: `apps/admin/src/types/api-helpers.ts`
   - Utility types for extracting request/response types
   - Helper functions for type-safe API access

## Using Generated Types

### 1. Direct Schema Import
```typescript
import type { components } from '@/types/api.generated';

// Use specific schema types
type LoginRequest = components['schemas']['LoginRequest'];
type ProposalResponse = components['schemas']['ProposalResponse'];
```

### 2. Using Type Helpers
```typescript
import type { ApiResponse, ApiRequestBody } from '@/types/api-helpers';

// Extract response type for an endpoint
type LoginResponse = ApiResponse<'/api/v1/auth/login', 'post'>;

// Extract request body type
type CreateProposalRequest = ApiRequestBody<'/api/v1/finance/capex/proposals', 'post'>;
```

### 3. In API Calls
```typescript
async function createProposal(data: CreateProposalRequest): Promise<ProposalResponse> {
  const response = await fetch('/api/v1/finance/capex/proposals', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  
  return response.json() as Promise<ProposalResponse>;
}
```

### 4. With React (TypeScript)
```typescript
import { useState, useEffect } from 'react';
import type { components } from '@/types/api.generated';

type ProposalListItemResponse = components['schemas']['ProposalListItemResponse'];

function ProposalList() {
  const [proposals, setProposals] = useState<ProposalListItemResponse[]>([]);
  
  useEffect(() => {
    fetchProposals().then(setProposals);
  }, []);
  
  return (
    <div>
      {proposals.map(proposal => (
        <div key={proposal.id}>
          {proposal.name} - {proposal.status}
        </div>
      ))}
    </div>
  );
}
```

## Available Schema Types

### Core Types
- `AccountResponse` - Account information
- `LoginRequest` / `LoginResponse` - Authentication
- `WorkspaceResponse` / `WorkspaceCreate` - Workspace management

### CapEx Proposal Types
- `CreateProposalRequest` - Create new proposal
- `UpdateProposalRequest` - Update existing proposal
- `ProposalResponse` - Full proposal details
- `ProposalListResponse` - List of proposals with pagination
- `ProposalListItemResponse` - Individual proposal in list

### Workflow Types
- `WorkflowDefinitionResponse` - Workflow definition
- `WorkflowInstanceResponse` - Running workflow instance
- `StepResponse` - Workflow step

### Other Types
- `ErrorResponse` - Standard error response
- `ValidationErrorDetail` - Field validation errors
- `HealthCheckResponse` - Health check status

## Best Practices

### 1. Always Regenerate After API Changes
```bash
# After updating backend API
cd synteraiq-ui
./scripts/generate-all-types.sh
```

### 2. Use Type Guards
```typescript
function isApprovedProposal(proposal: ProposalResponse): boolean {
  return proposal.status === 'approved';
}

function isBudgetedProposal(proposal: ProposalResponse): boolean {
  return proposal.category === 'budgeted';
}
```

### 3. Handle Optional Fields
```typescript
// Many fields are optional, always check
if (proposal.aop_project_id) {
  // Handle budgeted proposal
}

// Use nullish coalescing for defaults
const amount = parseFloat(proposal.budget_base ?? '0');
```

### 4. Type-Safe API Client
Create a typed API client class:
```typescript
class TypedApiClient {
  async get<Path extends keyof paths>(
    path: Path
  ): Promise<ApiResponse<Path, 'get'>> {
    // Implementation
  }
  
  async post<Path extends keyof paths>(
    path: Path,
    body: ApiRequestBody<Path, 'post'>
  ): Promise<ApiResponse<Path, 'post'>> {
    // Implementation
  }
}
```

## Troubleshooting

### Types Not Generating?
1. Ensure backend is running: `task dev` in synteraiq-engine
2. Check API is accessible: `curl http://localhost:8000/openapi.json`
3. Verify npm packages: `npm install` in synteraiq-ui

### Type Mismatches?
1. Regenerate types after API changes
2. Check for version mismatches between frontend and backend
3. Clear TypeScript cache: `rm -rf node_modules/.cache`

### Missing Types?
1. Check if endpoint is documented in OpenAPI
2. Verify endpoint has proper type annotations in Python
3. Ensure Pydantic models are properly defined

## Example Files
- Full example: `apps/admin/src/examples/using-generated-types.example.ts`
- Type helpers: `apps/admin/src/types/api-helpers.ts`

## Related Documentation
- [OpenAPI Specification](https://swagger.io/specification/)
- [openapi-typescript](https://github.com/drwpow/openapi-typescript)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)