/**
 * Hook to fetch workspaces where a playbook is enabled
 * 
 * Used for smart navigation from account-level playbook clicks
 */

import { useState, useEffect } from 'react';
import { fetchClient } from '@/src/utils/api-client';
import { getAccessToken } from '@/src/features/auth/utils/auth-utils';

interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface UsePlaybookWorkspacesResult {
  workspaces: Workspace[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function usePlaybookWorkspaces(playbookId?: string): UsePlaybookWorkspacesResult {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchWorkspaces = async () => {
    if (!playbookId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = getAccessToken();
      if (!token) {
        throw new Error('No authentication token');
      }

      const response = await fetchClient(`/core/playbooks/playbook/${playbookId}/workspaces`);
      
      const data = await response.json();
      
      if (data?.data?.workspaces) {
        setWorkspaces(data.data.workspaces);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Failed to fetch playbook workspaces:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, [playbookId]);

  return {
    workspaces,
    loading,
    error,
    refetch: fetchWorkspaces,
  };
}


