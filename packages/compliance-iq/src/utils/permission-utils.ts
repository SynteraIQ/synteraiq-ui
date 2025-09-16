/**
 * Permission requirement types for AND/OR logic
 *
 * Examples:
 *
 * 1. Simple single permission:
 *    PERMISSIONS.ROLES.VIEW
 *
 * 2. Array of permissions (AND logic - backward compatible):
 *    [PERMISSIONS.ROLES.CREATE, PERMISSIONS.ROLES.EDIT]
 *
 * 3. OR logic - user needs ANY of these permissions:
 *    requireAny(PERMISSIONS.ROLES.CREATE, PERMISSIONS.ROLES.MANAGE, PERMISSIONS.SYSTEM.ADMIN)
 *
 * 4. AND logic - user needs ALL of these permissions:
 *    requireAll(PERMISSIONS.ROLES.VIEW, PERMISSIONS.ROLES.CREATE)
 *
 * 5. Complex nested logic - (CREATE AND EDIT) OR MANAGE OR SYSTEM.ADMIN:
 *    requireAny(
 *      requireAll(PERMISSIONS.ROLES.CREATE, PERMISSIONS.ROLES.EDIT),
 *      PERMISSIONS.ROLES.MANAGE,
 *      PERMISSIONS.SYSTEM.ADMIN
 *    )
 *
 * 6. Usage with withPermission HOC:
 *    export default withPermission(MyComponent, requireAny(
 *      PERMISSIONS.ROLES.CREATE,
 *      PERMISSIONS.ROLES.MANAGE,
 *      PERMISSIONS.SYSTEM.ADMIN
 *    ));
 */
export type PermissionRequirement =
  | string // Simple permission string
  | string[] // Array of permissions (AND logic by default for backward compatibility)
  | {
      type: 'AND';
      permissions: (string | PermissionRequirement)[];
    }
  | {
      type: 'OR';
      permissions: (string | PermissionRequirement)[];
    };

/**
 * Checks if user permissions satisfy the requirement schema
 * @param userPermissions - List of permissions the user has
 * @param requirement - Permission requirement (string, array, or AND/OR object)
 * @returns true if user satisfies the permission requirement
 */
export function hasRequiredPermissions(
  userPermissions: string[],
  requirement: PermissionRequirement
): boolean {
  // Handle empty or missing user permissions
  if (!userPermissions || userPermissions.length === 0) {
    // If no requirements, grant access
    if (!requirement) return true;

    // Check if requirement is empty
    if (Array.isArray(requirement) && requirement.length === 0) return true;
    if (typeof requirement === 'object' && 'permissions' in requirement && requirement.permissions.length === 0) return true;

    // Otherwise, no permissions means no access
    return false;
  }

  // Handle different requirement types
  if (typeof requirement === 'string') {
    // Single permission check
    return userPermissions.includes(requirement);
  }

  if (Array.isArray(requirement)) {
    // Array means AND logic (backward compatibility)
    if (requirement.length === 0) return true;
    return requirement.every(permission =>
      hasRequiredPermissions(userPermissions, permission)
    );
  }

  if (typeof requirement === 'object' && 'type' in requirement) {
    // Handle AND/OR logic objects
    if (requirement.type === 'AND') {
      // All permissions in the group must be satisfied
      return requirement.permissions.every(permission =>
        hasRequiredPermissions(userPermissions, permission)
      );
    }

    if (requirement.type === 'OR') {
      // At least one permission in the group must be satisfied
      if (requirement.permissions.length === 0) return true;
      return requirement.permissions.some(permission =>
        hasRequiredPermissions(userPermissions, permission)
      );
    }
  }

  // Default to no access for unknown requirement types
  return false;
}

/**
 * Helper function to create AND permission requirement
 * @param permissions - Permissions that all must be satisfied
 * @returns AND permission requirement object
 */
export function requireAll(...permissions: PermissionRequirement[]): PermissionRequirement {
  return {
    type: 'AND',
    permissions
  };
}

/**
 * Helper function to create OR permission requirement
 * @param permissions - Permissions where at least one must be satisfied
 * @returns OR permission requirement object
 */
export function requireAny(...permissions: PermissionRequirement[]): PermissionRequirement {
  return {
    type: 'OR',
    permissions
  };
}