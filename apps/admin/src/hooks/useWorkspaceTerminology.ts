import { useAuth } from '@/src/providers/AuthContext';
import { useAccountBranding } from './useAccountBranding';
import { useMemo } from 'react';

/**
 * Hook to determine workspace terminology based on account branding
 * 
 * Phase 1 White-Labeling: Now uses account-level branding configuration
 * Falls back to account type if no custom labels are set
 * 
 * Examples:
 * - GMR: "Airport" / "Airports"  
 * - Default: "Business Unit" / "Business Units"
 * - Individual: "Workspace" / "Workspaces"
 */
export function useWorkspaceTerminology() {
  const { user } = useAuth();
  const { branding, getLabel } = useAccountBranding();

  const isIndividual = useMemo(() => {
    return user?.account_type === 'individual';
  }, [user?.account_type]);

  // Default terminology based on account type
  const defaultSingular = isIndividual ? 'Workspace' : 'Business Unit';
  const defaultPlural = isIndividual ? 'Workspaces' : 'Business Units';

  return {
    isIndividual,
    isEnterprise: !isIndividual,
    // Singular terminology (uses branding or falls back to default)
    workspaceSingular: getLabel('workspace', defaultSingular),
    workspaceSingularLower: getLabel('workspace_lowercase', defaultSingular.toLowerCase()),
    // Plural terminology (uses branding or falls back to default)
    workspacePlural: getLabel('workspaces', defaultPlural),
    workspacePluralLower: getLabel('workspaces_lowercase', defaultPlural.toLowerCase())
  };
}

