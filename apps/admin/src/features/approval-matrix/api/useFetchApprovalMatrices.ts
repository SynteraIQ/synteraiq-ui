/**
 * useFetchApprovalMatrices Hook
 * 
 * React Query hook to fetch approval matrices with filters
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { ApprovalMatrixListResponse } from '../model/types';

interface FetchMatricesParams {
  workspace_id?: string | null;
  playbook_id?: string | null;
  is_active?: boolean | null;
  page?: number;
  page_size?: number;
}

export const useFetchApprovalMatrices = (params: FetchMatricesParams = {}) => {
  return useQuery({
    queryKey: ['approval-matrices', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.workspace_id) searchParams.append('workspace_id', params.workspace_id);
      if (params.playbook_id) searchParams.append('playbook_id', params.playbook_id);
      if (params.is_active !== undefined && params.is_active !== null) {
        searchParams.append('is_active', params.is_active.toString());
      }
      searchParams.append('page', (params.page || 1).toString());
      searchParams.append('page_size', (params.page_size || 100).toString());

      const response = await fetchClient(
        `/finance/approval-matrices?${searchParams.toString()}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch approval matrices');
      }
      
      const result = await response.json();
      
      // Handle different response formats
      if (result.data) {
        return result.data as ApprovalMatrixListResponse;
      }
      
      // Fallback: return empty list
      return { items: [], total: 0 } as ApprovalMatrixListResponse;
    },
  });
};

