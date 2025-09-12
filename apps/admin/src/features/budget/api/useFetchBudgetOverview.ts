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
      // Build query string from params
      const queryParams = new URLSearchParams();
      if (params?.fiscal_year) queryParams.append('fiscal_year', params.fiscal_year);
      if (params?.department) queryParams.append('department', params.department);
      if (params?.budget_type) queryParams.append('budget_type', params.budget_type);
      if (params?.workspace_id) queryParams.append('workspace_id', params.workspace_id);
      
      const queryString = queryParams.toString();
      const url = queryString ? `/finance/budget/overview?${queryString}` : '/finance/budget/overview';
      
      const response = await fetchClient(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch budget overview');
      }
      
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};