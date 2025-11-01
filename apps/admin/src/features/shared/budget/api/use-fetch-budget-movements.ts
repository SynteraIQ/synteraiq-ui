import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { BudgetApiResponse, BudgetMovements, MovementQueryParams } from '../model/budget-types';

export const useFetchBudgetMovements = (params: MovementQueryParams) => {
  return useQuery<BudgetMovements>({
    queryKey: ['budget', 'movements', params],
    queryFn: async () => {
      const queryString = '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString();

      // Using playbook slug-based routing for CapEx
      const response = await fetchClient(`/playbooks/capex/budget/movements${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget movements');
      }

      const data: BudgetApiResponse<BudgetMovements> = await response.json();
      return data.data;
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!params.fiscal_year, // Only fetch if fiscal_year is provided
  });
};
