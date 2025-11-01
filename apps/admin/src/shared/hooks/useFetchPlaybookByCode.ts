/**
 * useFetchPlaybookByCode Hook
 * 
 * Fetches a playbook by its code (e.g., "CAPEX", "FIELD", "KNOWLEDGE")
 * Used to get playbook ID and version for context
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';

interface Playbook {
  id: string;
  account_id: string;
  workspace_id?: string;
  name: string;
  code: string;
  slug?: string;
  version: string;
  domain: string;
  description?: string;
  is_custom: boolean;
  status: string;
  manifest: Record<string, any>;
  created_at: string;
  updated_at: string;
}

interface UseFetchPlaybookByCodeOptions {
  enabled?: boolean;
}

export const useFetchPlaybookByCode = (
  code: string,
  options: UseFetchPlaybookByCodeOptions = {}
) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: ['playbook-by-code', code],
    queryFn: async () => {
      const response = await fetchClient(`/core/playbooks?code=${code}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch playbook with code: ${code}`);
      }

      const data: { playbooks: Playbook[] } = await response.json();
      
      // Return first matching playbook (should only be one per account)
      return data.playbooks?.[0] || null;
    },
    enabled: enabled && !!code,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

