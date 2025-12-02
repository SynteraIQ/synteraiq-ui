/**
 * useFetchCrossUtilRequest Hook
 *
 * Fetches cross-utilization request details including allocations.
 * Used to get real-time data for allocation dialogs (Source HOD, SPG).
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface CrossUtilAllocation {
  id: string;
  donor_budget_id: string;
  donor_project_id?: string;
  donor_department_id?: string;
  donor_name: string;
  donor_code: string;
  allocated_amount: number;
  allocated_amount_display?: string;
  allocated_amount_display_value?: number;
  allocated_amount_currency_unit?: string;
  created_by_role?: string;
  allocated_by: string;
  status: string;
}

export interface CrossUtilRequest {
  id: string;
  type: 'internal' | 'external';
  requested_amount: number;
  requested_amount_display?: string;
  requested_amount_display_value?: number;
  requested_amount_currency_unit?: string;
  total_allocated: number;
  total_allocated_display?: string;
  total_allocated_display_value?: number;
  total_allocated_currency_unit?: string;
  status: string;
  allocations: CrossUtilAllocation[];
}

interface CrossUtilRequestResponse {
  success: boolean;
  data: CrossUtilRequest;
  message?: string;
}

export const useFetchCrossUtilRequest = (requestId?: string) => {
  return useQuery({
    queryKey: ['cross-util-request', requestId],
    queryFn: async () => {
      if (!requestId) throw new Error('Request ID is required');

      const url = `/playbooks/capex/cross-utilization/${requestId}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch cross-util request');
      }

      const result: CrossUtilRequestResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch cross-util request');
      }

      return result.data;
    },
    enabled: !!requestId,
    staleTime: 10 * 1000, // 10 seconds - relatively fresh for approval scenarios
    gcTime: 60 * 1000, // 1 minute
  });
};
