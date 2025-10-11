import { useAuth } from '@/src/providers/AuthContext';
import { useMemo } from 'react';

/**
 * Hook to determine workspace terminology based on account type
 * Returns "Workspace" for individual accounts, "Business Unit" for enterprise/business
 */
export function useWorkspaceTerminology() {
  const { user } = useAuth();

  const isIndividual = useMemo(() => {
    return user?.account_type === 'individual';
  }, [user?.account_type]);

  return {
    isIndividual,
    isEnterprise: !isIndividual,
    // Singular terminology
    workspaceSingular: isIndividual ? 'Workspace' : 'Business Unit',
    workspaceSingularLower: isIndividual ? 'workspace' : 'business unit',
    // Plural terminology
    workspacePlural: isIndividual ? 'Workspaces' : 'Business Units',
    workspacePluralLower: isIndividual ? 'workspaces' : 'business units'
  };
}

