import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type {
  BudgetApiResponse,
  BudgetInsightsSummary,
  DepartmentInsights,
  BudgetTrends,
  BudgetAlerts,
  DepartmentQueryParams,
  TrendQueryParams
} from '../model/budget-types';

// Fetch Budget Insights Summary
export const useFetchBudgetInsightsSummary = (fiscal_year?: string, workspace_id?: string) => {
  return useQuery<BudgetInsightsSummary>({
    queryKey: ['budget', 'insights', 'summary', fiscal_year, workspace_id],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fiscal_year) params.append('fiscal_year', fiscal_year);
      if (workspace_id) params.append('workspace_id', workspace_id);
      const queryString = params.toString() ? `?${params.toString()}` : '';

      const response = await fetchClient(`/finance/budget/insights/summary/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget insights summary');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Fetch Department Budget Insights
export const useFetchDepartmentInsights = (params?: DepartmentQueryParams) => {
  return useQuery<DepartmentInsights>({
    queryKey: ['budget', 'insights', 'departments', params],
    queryFn: async () => {
      const queryString = params ? '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString() : '';

      const response = await fetchClient(`/finance/budget/insights/departments/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch department insights');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 60000,
    gcTime: 5 * 60 * 1000,
  });
};

// Fetch Budget Trends
export const useFetchBudgetTrends = (params?: TrendQueryParams) => {
  return useQuery<BudgetTrends>({
    queryKey: ['budget', 'insights', 'trends', params],
    queryFn: async () => {
      const queryString = params ? '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString() : '';

      const response = await fetchClient(`/finance/budget/insights/trends/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget trends');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 60000,
    gcTime: 5 * 60 * 1000,
  });
};

// Fetch Budget Alerts
export const useFetchBudgetAlerts = (workspace_id?: string) => {
  return useQuery<BudgetAlerts>({
    queryKey: ['budget', 'insights', 'alerts', workspace_id],
    queryFn: async () => {
      const queryString = workspace_id ? `?workspace_id=${workspace_id}` : '';

      const response = await fetchClient(`/finance/budget/insights/alerts/${queryString}`, {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget alerts');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 30000, // 30 seconds for alerts
    gcTime: 2 * 60 * 1000, // 2 minutes
  });
};