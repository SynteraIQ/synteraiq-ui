import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { BudgetApiResponse, BudgetOverview, BudgetQueryParams } from '../model/budget-types';

export const useFetchBudgetOverview = (params?: BudgetQueryParams) => {
  return useQuery<BudgetApiResponse<BudgetOverview>>({
    queryKey: ['budget', 'overview', params],
    queryFn: async () => {
      const queryString = params ? '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString() : '';

      const response = await fetchClient(`/finance/budget/overview/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      return response;
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};