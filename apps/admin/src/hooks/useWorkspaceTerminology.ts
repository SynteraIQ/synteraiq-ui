/**
 * Hook to provide consistent terminology for workspaces
 * Workspaces are data isolation boundaries within an account
 */

export function useWorkspaceTerminology() {
  return {
    workspaceSingular: 'Workspace',
    workspacePlural: 'Workspaces',
    workspaceShort: 'WS',
    workspaceSingularLower: 'workspace',
    workspacePluralLower: 'workspaces',
    isIndividual: false,  // false = multi-tenant enterprise mode
    
    // Additional terminology
    departmentSingular: 'Department',
    departmentPlural: 'Departments',
    departmentSingularLower: 'department',
    departmentPluralLower: 'departments',
  };
}

