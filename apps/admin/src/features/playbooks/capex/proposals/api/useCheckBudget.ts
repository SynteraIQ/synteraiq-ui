/**
 * Budget Check API Hook
 * 
 * Checks if proposal has sufficient budget available.
 * Used to determine if cross-utilization is needed.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface BudgetCheckResult {
  has_sufficient: boolean;
  required: number;
  required_display?: string;
  available: number;
  available_display?: string;
  shortfall: number;
  shortfall_display?: string;
  fiscal_year: number;
  department_id: string | null;
}

interface CheckBudgetParams {
  department_id: string;
  fiscal_year: number;
  amount: number;
  enabled?: boolean;
}

/**
 * Hook to check budget availability for a proposal.
 * 
 * This is called BEFORE proposal creation to determine:
 * - If cross-utilization is needed
 * - What the shortfall amount is
 * - Which workflow to auto-start
 * 
 * @param params - Budget check parameters
 * @returns Budget check result with shortfall info
 */
export const useCheckBudget = ({
  department_id,
  fiscal_year,
  amount,
  enabled = true
}: CheckBudgetParams) => {
  return useQuery<BudgetCheckResult>({
    queryKey: ['budget-check', department_id, fiscal_year, amount],
    queryFn: async () => {
      const response = await fetchClient(
        `/finance/budget/check?department_id=${department_id}&fiscal_year=${fiscal_year}&amount=${amount}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to check budget availability');
      }
      
      const data = await response.json();
      return data.data as BudgetCheckResult;
    },
    enabled: enabled && !!department_id && !!fiscal_year && amount > 0,
    staleTime: 30 * 1000, // Cache for 30 seconds
    retry: false,
  });
};

