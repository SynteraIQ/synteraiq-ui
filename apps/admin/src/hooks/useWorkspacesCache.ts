/**
 * Mock implementation of workspace cache hook
 * TODO: Replace with real implementation when backend is ready
 */

import { useMemo } from 'react';

interface Workspace {
  id: string;
  slug: string;
  name: string;
  description?: string;
  enabled_playbooks?: any[];
}

export function useWorkspacesCache() {
  // Mock workspaces data
  const workspaces: Workspace[] = useMemo(() => [
    {
      id: '1',
      slug: 'ghai',
      name: 'GHAI',
      description: 'GHAI Organization',
      enabled_playbooks: []
    },
    {
      id: '2',
      slug: 'gems',
      name: 'GEMS',
      description: 'GEMS Organization',
      enabled_playbooks: []
    }
  ], []);

  const getWorkspaceBySlug = (slug: string) => {
    return workspaces.find(w => w.slug === slug);
  };

  return {
    workspaces,
    getWorkspaceBySlug,
    isLoading: false,
    error: null
  };
}

