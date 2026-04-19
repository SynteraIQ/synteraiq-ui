/** Not satisfied by system.admin or capex.admin alone — needs explicit role assignment. */
const CAPEX_PROPOSAL_INITIATION_PERMISSIONS = new Set([
  'capex.proposal.create',
  'capex.proposal.submit',
]);

/** Keys that denote read/browse access; system.admin always satisfies these. */
function isReadLikePermission(key: string): boolean {
  if (!key) return false;
  if (key.endsWith('.read')) return true;
  if (key.includes('.read.')) return true;
  return false;
}

export type PermissionRequirement =
  | string // Simple permission string
  | string[] // Array of permissions 


/**
* Check if user has admin permissions for a specific resource
* @param user - User object from auth context
* @param resource - The resource to check admin access for (e.g., 'roles', 'capex', 'budgets')
* @returns Boolean indicating if user has admin permissions for the resource
*/
export function hasAdminForResource(
  userPermissions: string[],
  resource: string
): boolean {

  // Check for system admin permission (grants admin to all resources)
  const hasSystemAdmin = userPermissions.includes('system.admin');

  // Check for resource-specific admin permission
  const hasResourceAdmin = userPermissions.includes(`${resource}.admin`);

  // Return true if user has either system admin or resource-specific admin
  return hasSystemAdmin || hasResourceAdmin;
}

/**
 * Checks if user permissions satisfy the requirement schema
 * @param userPermissions - List of permissions the user has
 * @param requirement - Permission requirement (string, array)
 * @returns true if user satisfies the permission requirement
 */
export function hasRequiredPermissions(
  userPermissions: string[],
  requirement: PermissionRequirement
): boolean {
  // Handle empty or missing user permissions
  if (!userPermissions || userPermissions.length === 0) {
    // If no requirements, grant access
    if (!requirement || (Array.isArray(requirement) && requirement.length === 0)) return true;

    // Otherwise, no permissions means no access
    return false;
  }

  // Handle array of permissions (OR logic)
  if (Array.isArray(requirement)) {
    if (requirement.length === 0) return true;

    return requirement.some(permission =>
      hasRequiredPermissions(userPermissions, permission)
    );
  }

  // Handle string permission - check if user has this specific permission
  if (typeof requirement === 'string') {
    // Direct match
    if (userPermissions.includes(requirement)) {
      return true;
    }
    
    // system.admin: all read-like permissions; otherwise all except CapEx initiation (initiator-only)
    if (userPermissions.includes('system.admin')) {
      if (isReadLikePermission(requirement)) {
        return true;
      }
      if (!CAPEX_PROPOSAL_INITIATION_PERMISSIONS.has(requirement)) {
        return true;
      }
    }

    // Resource-level admin (e.g., user.admin) — capex.admin does not imply proposal create/submit
    const parts = requirement.split('.');
    if (parts.length >= 2) {
      const resourceAdmin = `${parts[0]}.admin`;
      if (userPermissions.includes(resourceAdmin)) {
        if (
          resourceAdmin === 'capex.admin' &&
          CAPEX_PROPOSAL_INITIATION_PERMISSIONS.has(requirement)
        ) {
          return false;
        }
        return true;
      }
    }
    
    return false;
  }

  // Default to no access for unknown requirement types
  return false;
}