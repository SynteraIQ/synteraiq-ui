/**
 * Budget Check API Hook
 * 
 * Checks if proposal has sufficient budget available.
 * Used to determine if cross-utilization is needed.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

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
  /** Same unit as CapEx proposal.amount / AOP display: lakhs for INR (not absolute rupees). */
  amount: number;
  aop_project_id?: string;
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
  aop_project_id,
  enabled = true
}: CheckBudgetParams) => {
  const { playbookSlug } = usePlaybookRoute();

  return useQuery<BudgetCheckResult>({
    queryKey: ['budget-check', playbookSlug, department_id, fiscal_year, amount, aop_project_id],
    queryFn: async () => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to check budget');
      }

      const params = new URLSearchParams({
        department_id,
        fiscal_year: fiscal_year.toString(),
        amount: amount.toString(),
      });
      
      if (aop_project_id) {
        params.append('aop_project_id', aop_project_id);
      }

      const response = await fetchClient(
        `/playbooks/${playbookSlug}/budget/check?${params.toString()}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to check budget availability');
      }
      
      const data = await response.json();
      return data.data as BudgetCheckResult;
    },
    enabled: enabled && !!playbookSlug && !!department_id && !!fiscal_year && amount > 0,
    staleTime: 30 * 1000, // Cache for 30 seconds
    retry: false,
  });
};

