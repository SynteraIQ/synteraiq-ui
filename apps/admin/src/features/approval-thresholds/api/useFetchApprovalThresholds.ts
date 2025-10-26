/**
 * useFetchApprovalThresholds Hook
 * 
 * React Query hook to fetch approval thresholds with filters
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { ApprovalThresholdListResponse, ApprovalThresholdFilters } from '../model/types';

export const useFetchApprovalThresholds = (filters: ApprovalThresholdFilters) => {
  return useQuery({
    queryKey: ['approval-thresholds', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('workspace_id', filters.workspace_id);
      if (filters.playbook_id) params.append('playbook_id', filters.playbook_id);
      if (filters.is_active !== undefined && filters.is_active !== null) {
        params.append('is_active', filters.is_active.toString());
      }
      params.append('page', (filters.page || 1).toString());
      params.append('page_size', (filters.page_size || 100).toString());

      const response = await fetchClient(
        `/finance/approval-thresholds?${params.toString()}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch approval thresholds');
      }
      
      const result = await response.json();
      return result.data as ApprovalThresholdListResponse;
    },
    enabled: !!filters.workspace_id,
  });
};

