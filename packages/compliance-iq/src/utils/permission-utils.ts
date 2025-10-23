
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
    
    // Check for system.admin wildcard (grants all permissions)
    if (userPermissions.includes('system.admin')) {
      return true;
    }
    
    // Check for resource-level admin (e.g., user.admin grants user.create, user.read, etc.)
    const parts = requirement.split('.');
    if (parts.length >= 2) {
      const resourceAdmin = `${parts[0]}.admin`;
      if (userPermissions.includes(resourceAdmin)) {
        return true;
      }
    }
    
    return false;
  }

  // Default to no access for unknown requirement types
  return false;
}