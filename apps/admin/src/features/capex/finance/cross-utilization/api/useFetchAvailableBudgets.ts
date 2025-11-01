/**
 * useFetchAvailableBudgets Hook
 * 
 * Fetches available budget sources for allocation
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { BudgetAllocation, AvailableBudgetsFilters } from '../model/types';

interface UseFetchAvailableBudgetsOptions {
  filters?: AvailableBudgetsFilters;
  enabled?: boolean;
}

export const useFetchAvailableBudgets = (
  options: UseFetchAvailableBudgetsOptions = {}
) => {
  const { filters, enabled = true } = options;

  return useQuery({
    queryKey: ['available-budgets', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (filters?.workspace_id) params.append('workspace_id', filters.workspace_id);
      if (filters?.department_id) params.append('department_id', filters.department_id);
      if (filters?.budget_type) params.append('budget_type', filters.budget_type);
      if (filters?.min_available) params.append('min_available', filters.min_available.toString());

      const queryString = params.toString();
      const url = `/finance/budgets/available${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch available budgets');
      }

      const data: { budgets: BudgetAllocation[] } = await response.json();
      return data.budgets;
    },
    enabled: enabled && !!filters?.workspace_id,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

