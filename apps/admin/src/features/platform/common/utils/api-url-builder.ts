/**
 * API URL Builder Utilities
 *
 * Helpers for constructing API endpoints with slug-based routing.
 * Supports both old and new routing patterns for backward compatibility.
 */

/**
 * Build proposal API endpoint with playbook slug
 *
 * @param playbookSlug - The playbook slug from route context
 * @param path - Additional path after /proposals (e.g., 'search', '{id}', '{id}/submit')
 * @param workspaceSlug - Optional workspace slug to include as query parameter
 * @returns Full API endpoint path
 *
 * @example
 * buildProposalEndpoint('capex', 'search') // '/playbooks/capex/proposals/search'
 * buildProposalEndpoint('capex', '123') // '/playbooks/capex/proposals/123'
 * buildProposalEndpoint('capex', '123/submit', 'workspace-1') // '/playbooks/capex/proposals/123/submit?workspace_slug=workspace-1'
 */
export function buildProposalEndpoint(
  playbookSlug: string | null | undefined,
  path?: string,
  workspaceSlug?: string | null
): string {
  // Validate playbook slug
  if (!playbookSlug) {
    throw new Error('playbookSlug is required for proposal endpoints');
  }

  // Build base path
  let endpoint = `/playbooks/${playbookSlug}/proposals`;

  // Append additional path if provided
  if (path) {
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    endpoint += normalizedPath;
  }

  // Add workspace slug as query parameter if provided
  if (workspaceSlug) {
    endpoint += `?workspace_slug=${workspaceSlug}`;
  }

  return endpoint;
}

/**
 * Build any playbook-scoped API endpoint
 *
 * @param playbookSlug - The playbook slug from route context
 * @param resource - Resource name (e.g., 'proposals', 'aop', 'projects')
 * @param path - Additional path after resource (optional)
 * @param workspaceSlug - Optional workspace slug to include as query parameter
 * @returns Full API endpoint path
 *
 * @example
 * buildPlaybookEndpoint('capex', 'aop', 'projects') // '/playbooks/capex/aop/projects'
 * buildPlaybookEndpoint('capex', 'approval-matrices') // '/playbooks/capex/approval-matrices'
 */
export function buildPlaybookEndpoint(
  playbookSlug: string | null | undefined,
  resource: string,
  path?: string,
  workspaceSlug?: string | null
): string {
  // Validate playbook slug
  if (!playbookSlug) {
    throw new Error('playbookSlug is required for playbook endpoints');
  }

  // Build base path
  let endpoint = `/playbooks/${playbookSlug}/${resource}`;

  // Append additional path if provided
  if (path) {
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    endpoint += normalizedPath;
  }

  // Add workspace slug as query parameter if provided
  if (workspaceSlug) {
    endpoint += `?workspace_slug=${workspaceSlug}`;
  }

  return endpoint;
}

/**
 * Add query parameters to an endpoint
 *
 * @param endpoint - Base endpoint
 * @param params - Query parameters as key-value object
 * @returns Endpoint with query parameters
 *
 * @example
 * addQueryParams('/playbooks/capex/proposals/search', { page: 1, status: 'pending' })
 * // '/playbooks/capex/proposals/search?page=1&status=pending'
 */
export function addQueryParams(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, String(value));
    }
  });

  const queryString = queryParams.toString();
  if (!queryString) {
    return endpoint;
  }

  // Check if endpoint already has query parameters
  const separator = endpoint.includes('?') ? '&' : '?';
  return `${endpoint}${separator}${queryString}`;
}
