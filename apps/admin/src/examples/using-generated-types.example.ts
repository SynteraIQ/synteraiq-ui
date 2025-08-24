/**
 * Example: Using Generated TypeScript Types from OpenAPI
 * 
 * This file demonstrates how to use the auto-generated types in your TypeScript code.
 */

import type { ApiResponse, ApiRequestBody, Schema } from '../types/api-helpers';
import type { components } from '../types/api.generated';
import * as React from 'react'; // Import React if using React hooks

// ============================================================================
// 1. Using Schema Types (Direct component access)
// ============================================================================

// Access schema types directly from generated schemas
type AccountResponse = components['schemas']['AccountResponse'];
type LoginRequest = components['schemas']['LoginRequest'];
type LoginResponse = components['schemas']['LoginResponse'];
type CreateProposalRequest = components['schemas']['CreateProposalRequest'];
type ProposalResponse = components['schemas']['ProposalResponse'];
type ProposalListResponse = components['schemas']['ProposalListResponse'];
type ProposalListItemResponse = components['schemas']['ProposalListItemResponse'];
type WorkspaceResponse = components['schemas']['WorkspaceResponse'];
type WorkspaceCreate = components['schemas']['WorkspaceCreate'];

// ============================================================================
// 2. Using Helper Types (Type-safe API access)
// ============================================================================

// Extract response types for specific endpoints
type LoginApiResponse = ApiResponse<'/api/v1/auth/login', 'post'>;
type ProposalListApiResponse = ApiResponse<'/api/v1/finance/capex/proposals', 'get'>;
type ProposalCreateApiResponse = ApiResponse<'/api/v1/finance/capex/proposals', 'post'>;

// Extract request body types
type LoginApiRequest = ApiRequestBody<'/api/v1/auth/login', 'post'>;
type ProposalCreateRequest = ApiRequestBody<'/api/v1/finance/capex/proposals', 'post'>;
type ProposalUpdateRequest = ApiRequestBody<'/api/v1/finance/capex/proposals/{proposal_id}', 'put'>;

// ============================================================================
// 3. Example API Client Usage
// ============================================================================

class CapExApiClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl;
  }

  setToken(token: string) {
    this.token = token;
  }

  /**
   * Login to get access token
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error(`Login failed: ${response.statusText}`);
    }

    return response.json() as Promise<LoginResponse>;
  }

  /**
   * Create a new CapEx proposal with full type safety
   */
  async createProposal(proposal: CreateProposalRequest): Promise<ProposalResponse> {
    if (!this.token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${this.baseUrl}/api/v1/finance/capex/proposals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
      },
      body: JSON.stringify(proposal),
    });

    if (!response.ok) {
      throw new Error(`Failed to create proposal: ${response.statusText}`);
    }

    return response.json() as Promise<ProposalResponse>;
  }

  /**
   * List all proposals with type-safe response
   */
  async listProposals(): Promise<ProposalListResponse> {
    if (!this.token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${this.baseUrl}/api/v1/finance/capex/proposals`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to list proposals: ${response.statusText}`);
    }

    return response.json() as Promise<ProposalListApiResponse>;
  }

  /**
   * Get workspaces with type safety
   */
  async getWorkspaces(): Promise<WorkspaceResponse[]> {
    if (!this.token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${this.baseUrl}/api/v1/core/workspaces/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get workspaces: ${response.statusText}`);
    }

    return response.json() as Promise<WorkspaceResponse[]>;
  }
}

// ============================================================================
// 4. Example Usage with Full Type Safety
// ============================================================================

async function exampleUsage() {
  const client = new CapExApiClient();

  try {
    // Login - TypeScript knows the exact shape of LoginRequest and LoginResponse
    const loginResponse = await client.login({
      email: 'test@example.com',
      password: 'Test@123',
    });
    
    console.log('Logged in:', loginResponse.email);
    client.setToken(loginResponse.access_token);

    // Create proposal - TypeScript enforces all required fields
    const newProposal = await client.createProposal({
      name: 'Data Center Expansion',
      description: 'Expand capacity for growing demand',
      justification: 'Current capacity at 85%',
      category: 'unbudgeted', // TypeScript knows this must be 'budgeted' | 'unbudgeted'
      amount: 500000,
      priority: 'high', // TypeScript knows valid values
      // TypeScript will error if required fields are missing!
    } as CreateProposalRequest);

    console.log('Created proposal:', newProposal.id, newProposal.proposal_no);

    // List proposals - Response type is fully typed
    const proposals = await client.listProposals();
    console.log(`Found ${proposals.items?.length || 0} proposals`);
    
    // TypeScript provides autocomplete for all fields
    proposals.items?.forEach(proposal => {
      console.log(`- ${proposal.name}: ${proposal.status} (${proposal.budget_base})`);
    });

    // Get workspaces - Array of WorkspaceResponse
    const workspaces = await client.getWorkspaces();
    workspaces.forEach(workspace => {
      console.log(`Workspace: ${workspace.name} (${workspace.slug})`);
    });

  } catch (error) {
    console.error('API Error:', error);
  }
}

// ============================================================================
// 5. React Hook Example (if using React)
// ============================================================================

/**
 * Example React hook for proposals
 */
export function useProposals() {
  const [proposals, setProposals] = React.useState<ProposalListItemResponse[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchProposals = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const client = new CapExApiClient();
      // Get token from your auth state/context
      const token = localStorage.getItem('auth_token');
      if (token) {
        client.setToken(token);
        const response = await client.listProposals();
        setProposals(response.items || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch proposals');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchProposals();
  }, []);

  return { proposals, loading, error, refetch: fetchProposals };
}

// ============================================================================
// 6. Type Guards and Utilities
// ============================================================================

// Type guard to check if a proposal is approved
function isApprovedProposal(proposal: ProposalListItemResponse): boolean {
  return proposal.status === 'approved';
}

// Type guard to check if proposal is budgeted
function isBudgetedProposal(proposal: ProposalListItemResponse): boolean {
  return proposal.category === 'budgeted' && proposal.aop_project_id != null;
}

// Utility to calculate total budget from proposals
function calculateTotalBudget(proposals: ProposalListItemResponse[]): number {
  return proposals
    .filter(isApprovedProposal)
    .reduce((total, proposal) => {
      const amount = parseFloat(proposal.budget_base || '0');
      return total + amount;
    }, 0);
}

// ============================================================================
// Export for use in other files
// ============================================================================

export {
  CapExApiClient,
  exampleUsage,
  isApprovedProposal,
  isBudgetedProposal,
  calculateTotalBudget,
};

// Re-export commonly used types
export type {
  AccountResponse,
  LoginRequest,
  LoginResponse,
  CreateProposalRequest,
  ProposalResponse,
  WorkspaceResponse,
};