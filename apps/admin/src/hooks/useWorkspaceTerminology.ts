/**
 * Hook to provide consistent terminology for workspaces
 * Workspaces can be either Organizations or Departments
 */

export function useWorkspaceTerminology() {
  return {
    workspaceSingular: 'Organization',
    workspacePlural: 'Organizations',
    workspaceShort: 'Org',
    workspaceSingularLower: 'organization',
    workspacePluralLower: 'organizations',
    isIndividual: false,  // false = multi-tenant enterprise mode
    
    // Additional terminology
    departmentSingular: 'Department',
    departmentPlural: 'Departments',
    departmentSingularLower: 'department',
    departmentPluralLower: 'departments',
  };
}

