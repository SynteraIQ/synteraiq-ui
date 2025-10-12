/**
 * Hook to fetch playbooks from API
 * 
 * Phase 1: Just fetches standard products
 * Future: Will support filtering, licensing checks, etc.
 */

import { useState, useEffect } from 'react';
import { fetchClient } from '@/src/utils/api-client';
import { getAccessToken } from '@/src/features/auth/utils/auth-utils';
import type { Playbook } from '@/src/types/playbook';

interface UsePlaybooksResult {
  playbooks: Playbook[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function usePlaybooks(): UsePlaybooksResult {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPlaybooks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = getAccessToken();
      if (!token) {
        throw new Error('No authentication token');
      }

      const response = await fetchClient('/core/playbooks/standard-products');
      
      // Parse response
      const data = await response.json();
      
      // API returns { success: true, data: { products: [...] } }
      if (data?.data?.products) {
        setPlaybooks(data.data.products);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Failed to fetch playbooks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaybooks();
  }, []);

  return {
    playbooks,
    loading,
    error,
    refetch: fetchPlaybooks,
  };
}


/**
 * Hook to fetch account-licensed playbooks
 * 
 * Phase 2: Fetches playbooks licensed at account level
 */
export function useAccountPlaybooks(accountId?: string): UsePlaybooksResult {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAccountPlaybooks = async () => {
    if (!accountId) {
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

      const response = await fetchClient(`/core/playbooks/account/${accountId}/licensed`);
      
      // Parse response
      const data = await response.json();
      
      // API returns { success: true, data: { playbooks: [...] } }
      if (data?.data?.playbooks) {
        setPlaybooks(data.data.playbooks);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Failed to fetch account playbooks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccountPlaybooks();
  }, [accountId]);

  return {
    playbooks,
    loading,
    error,
    refetch: fetchAccountPlaybooks,
  };
}


/**
 * Hook to fetch playbooks for a specific workspace
 * 
 * Phase 2: Fetches only workspace-enabled playbooks
 */
export function useWorkspacePlaybooks(workspaceId?: string): UsePlaybooksResult {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchWorkspacePlaybooks = async () => {
    if (!workspaceId) {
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

      const response = await fetchClient(`/core/playbooks/workspace/${workspaceId}/enabled`);
      
      // Parse response
      const data = await response.json();
      
      // API returns { success: true, data: { playbooks: [...] } }
      if (data?.data?.playbooks) {
        setPlaybooks(data.data.playbooks);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Failed to fetch workspace playbooks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspacePlaybooks();
  }, [workspaceId]);

  return {
    playbooks,
    loading,
    error,
    refetch: fetchWorkspacePlaybooks,
  };
}

