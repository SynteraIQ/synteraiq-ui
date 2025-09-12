'use client';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { BudgetOverview, BudgetParams } from '../model/types';

/**
 * Hook to fetch budget overview data
 * @param params - Query parameters for budget overview
 * @returns Budget overview data with loading and error states
 */
export const useFetchBudgetOverview = (
  params?: BudgetParams,
  options?: Omit<UseQueryOptions<BudgetOverview>, 'queryKey' | 'queryFn'>
) => {
  return useQuery<BudgetOverview>({
    queryKey: ['budget-overview', params],
    queryFn: async () => {
      const response = await fetchClient('/finance/budget/overview', {
        params: {
          fiscal_year: params?.fiscal_year,
          department: params?.department,
          budget_type: params?.budget_type || 'capex',
          workspace_id: params?.workspace_id,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch budget overview');
      }
      
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};