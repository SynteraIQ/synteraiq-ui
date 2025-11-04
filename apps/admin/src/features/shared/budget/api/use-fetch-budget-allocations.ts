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
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget allocations');
      }

      const apiResponse = await response.json();

      // Extract pagination metadata from response
      const pagination = apiResponse.meta?.pagination;

      // Handle both response formats:
      // 1. Direct array: { data: [...] }
      // 2. Object with allocations: { data: { allocations: [...], summary: {...} } }
      const allocations = Array.isArray(apiResponse.data)
        ? apiResponse.data
        : apiResponse.data?.allocations || [];

      const summary = !Array.isArray(apiResponse.data) && apiResponse.data?.summary
        ? apiResponse.data.summary
        : {
            // Calculate summary from allocations if not provided
            total_budget: allocations.reduce((sum: number, a: any) => sum + (a.total || 0), 0),
            total_allocated: allocations.reduce((sum: number, a: any) => sum + (a.allocated_amount || 0), 0),
            total_reserved: allocations.reduce((sum: number, a: any) => sum + (a.reserved || 0), 0),
            total_available: allocations.reduce((sum: number, a: any) => sum + (a.available_budget || 0), 0),
            total_budget_display: '₹0',
            total_allocated_display: '₹0',
            total_reserved_display: '₹0',
            total_available_display: '₹0',
          };

      return {
        allocations,
        total_count: pagination?.total || allocations.length,
        page: pagination?.page,
        page_size: pagination?.page_size,
        total_pages: pagination?.total_pages,
        has_next: pagination?.has_next,
        has_prev: pagination?.has_prev,
        summary,
      };
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!params.fiscal_year, // Only fetch if fiscal_year is provided
  });
};
