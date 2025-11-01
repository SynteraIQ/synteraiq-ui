import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type {
  BudgetApiResponse,
  DepartmentBudgets,
  BudgetAllocations,
  AllocationQueryParams,
  BudgetType
} from '../model/budget-types';

// Fetch Department Budgets
export const useFetchDepartmentBudgets = (fiscal_year?: string, budget_type?: BudgetType) => {
  return useQuery<DepartmentBudgets>({
    queryKey: ['budget', 'departments', fiscal_year, budget_type],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fiscal_year) params.append('fiscal_year', fiscal_year);
      if (budget_type) params.append('budget_type', budget_type);
      const queryString = params.toString() ? `?${params.toString()}` : '';

      const response = await fetchClient(`/finance/budget/departments/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch department budgets');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 60000,
    gcTime: 5 * 60 * 1000,
  });
};

// Fetch Budget Allocations
export const useFetchBudgetAllocations = (params: AllocationQueryParams) => {
  return useQuery<BudgetAllocations>({
    queryKey: ['budget', 'allocations', params],
    queryFn: async () => {
      const queryString = '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString();

      const response = await fetchClient(`/finance/budget/allocations/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget allocations');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 60000,
    gcTime: 5 * 60 * 1000,
    enabled: !!params.fiscal_year, // Only run if fiscal_year is provided
  });
};