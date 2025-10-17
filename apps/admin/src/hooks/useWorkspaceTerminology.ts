/**
 * Hook to provide consistent terminology for workspaces/business units
 */

export function useWorkspaceTerminology() {
  return {
    workspaceSingular: 'Business Unit',
    workspacePlural: 'Business Units',
    workspaceShort: 'BU',
    workspaceSingularLower: 'business unit',
    workspacePluralLower: 'business units',
    isIndividual: false  // false = multi-tenant enterprise mode
  };
}

