/**
 * Mock implementation of playbook workspaces hook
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

export function usePlaybookWorkspaces(playbookId?: string) {
  const workspaces: Workspace[] = useMemo(() => {
    if (!playbookId) return [];
    
    // Mock: Return all workspaces for any playbook
    return [
      {
        id: '1',
        slug: 'ghai',
        name: 'GHAI',
        description: 'GHAI Business Unit',
        enabled_playbooks: []
      },
      {
        id: '2',
        slug: 'gems',
        name: 'GEMS',
        description: 'GEMS Business Unit',
        enabled_playbooks: []
      }
    ];
  }, [playbookId]);

  return {
    workspaces,
    loading: false,
    error: null
  };
}

