import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { BudgetApiResponse, BudgetAllocations, AllocationQueryParams } from '../model/budget-types';

export const useFetchBudgetAllocations = (params: AllocationQueryParams) => {
  return useQuery<BudgetAllocations>({
    queryKey: ['budget', 'allocations', params],
    queryFn: async () => {
      const queryString = '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString();

      // Using playbook slug-based routing for CapEx
      const response = await fetchClient(`/playbooks/capex/budget/allocations${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget allocations');
      }

      const data: BudgetApiResponse<BudgetAllocations> = await response.json();
      return data.data;
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!params.fiscal_year, // Only fetch if fiscal_year is provided
  });
};
