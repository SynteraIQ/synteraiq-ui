/**
 * Hook to fetch and manage workspace module entitlements
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/src/providers/AuthContext';

export interface WorkspaceModule {
  id: string;
  module_id: string;
  module_name: string;
  module_description?: string;
  module_icon: string;
  module_category: string;
  module_route_path: string;
  module_sort_order: number;
  status: string;
  enabled_at?: string;
  enabled_by?: string;
}

interface UseWorkspaceModulesReturn {
  modules: WorkspaceModule[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  enableModules: (moduleIds: string[]) => Promise<void>;
  disableModule: (moduleId: string) => Promise<void>;
}

export function useWorkspaceModules(workspaceId?: string): UseWorkspaceModulesReturn {
  const { getAccessToken } = useAuth();
  const [modules, setModules] = useState<WorkspaceModule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchModules = async () => {
    const token = getAccessToken();
    if (!workspaceId || !token) {
      setModules([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/workspaces/${workspaceId}/modules`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch workspace modules');
      }

      const data = await response.json();
      setModules(data.data?.modules || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Error fetching workspace modules:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const enableModules = async (moduleIds: string[]) => {
    const token = getAccessToken();
    if (!workspaceId || !token) {
      throw new Error('Workspace ID and token required');
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/workspaces/${workspaceId}/modules`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ module_ids: moduleIds }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to enable modules');
      }

      // Refetch to get updated list
      await fetchModules();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    }
  };

  const disableModule = async (moduleId: string) => {
    const token = getAccessToken();
    if (!workspaceId || !token) {
      throw new Error('Workspace ID and token required');
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/workspaces/${workspaceId}/modules/${moduleId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to disable module');
      }

      // Refetch to get updated list
      await fetchModules();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    }
  };

  useEffect(() => {
    fetchModules();
  }, [workspaceId]);

  return {
    modules,
    isLoading,
    error,
    refetch: fetchModules,
    enableModules,
    disableModule,
  };
}

