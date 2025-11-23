'use client';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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
  console.log('useFetchBudgetOverview called with params:', params);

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

      console.log('Making budget API call to:', url);

      const response = await fetchClient(url);

      console.log('Budget API response status:', response.status);

      if (!response.ok) {
        throw new Error('Failed to fetch budget overview');
      }

      const data = await response.json();
      console.log('Budget API data:', data);
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};