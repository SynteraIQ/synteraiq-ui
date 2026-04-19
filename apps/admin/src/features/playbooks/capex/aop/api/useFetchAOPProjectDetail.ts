/**
 * Hook to fetch AOP project details with budget summary and linked proposals
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseErrorResponse } from '@/src/features/platform/common/utils/error-handler';

interface AOPProjectYear {
  fiscal_year: number;
  planned: number;
  actuals_till_date: number;
  likely: number;
  approved: number;
  balance: number;
  upload_unit: string;
  available_budget: number;  // 🆕 Enhancement 2
  allocated_amount: number;
  reserved: number;
  // Display fields (backend formatted)
  planned_display: string;
  actuals_till_date_display: string;
  likely_display: string;
  approved_display: string;
  available_budget_display: string;
}

interface LinkedProposal {
  proposal_id: string;
  proposal_no: string;
  name: string;
  amount: number;
  amount_display: string;
  status: string;
  link_type: 'primary' | 'cross_util_donor' | 'cross_util_receiver';
  created_at?: string;
}

interface BudgetSummary {
  total_budget: number;
  approved_budget: number;
  pending_budget: number;
  available_budget: number;
  total_budget_display: string;
  approved_budget_display: string;
  pending_budget_display: string;
  available_budget_display: string;
}

interface AOPProjectDetail {
  id: string;
  project_no: string;
  name: string;
  description?: string;
  department_id?: string;
  department_name?: string;
  department_code?: string;
  type?: string;
  nature?: string;
  priority?: string;
  status?: string;
  /** Human-readable status (e.g. "Draft") */
  status_label?: string;
  fiscal_year?: number;
  /** FY strings from year rows (e.g. ["2025","2026"]) when multi-year */
  fiscal_years?: string[];
  budget_type?: string;  // 'budgeted' | 'unbudgeted'
  // 🆕 Additional fields from Excel
  category?: string;
  location?: string;
  io_wbs_issued?: boolean;
  wbs_number?: string;
  covered_in_mytp?: boolean;
  currency?: string;
  /** Reference project cost in absolute rupees (convert with rupeesToLakhsForm for display) */
  project_cost?: number | null;
  project_cost_display?: string | null;
  created_at?: string;
  updated_at?: string;
  // Relationships
  years: AOPProjectYear[];
  budget_summary?: BudgetSummary;  // 🆕 Enhancement 4
  linked_proposals?: LinkedProposal[];  // 🆕 Enhancement 3
  linked_proposals_count?: number;
}

interface UseFetchAOPProjectDetailParams {
  projectId: string;
  playbookSlug?: string;  // Added for playbook-based routing
  workspaceSlug?: string;  // Optional workspace context
  includeBudgetSummary?: boolean;
  includeLinkedProposals?: boolean;
  enabled?: boolean;
}

export const useFetchAOPProjectDetail = ({
  projectId,
  playbookSlug = 'capex',  // Default to capex for backward compatibility
  workspaceSlug,
  includeBudgetSummary = true,
  includeLinkedProposals = true,
  enabled = true
}: UseFetchAOPProjectDetailParams) => {
  return useQuery<AOPProjectDetail>({
    queryKey: ['aop-project', projectId, playbookSlug, workspaceSlug, { includeBudgetSummary, includeLinkedProposals }],
    enabled: enabled && !!projectId,
    queryFn: async () => {
      const params = new URLSearchParams({
        include_budget_summary: includeBudgetSummary.toString(),
        include_linked_proposals: includeLinkedProposals.toString()
      });

      if (workspaceSlug) {
        params.append('workspace_slug', workspaceSlug);
      }

      // Use playbook-based routing: /playbooks/{playbook_slug}/aop/projects/{id}
      const response = await fetchClient(
        `/playbooks/${playbookSlug}/aop/projects/${projectId}?${params.toString()}`
      );

      if (!response.ok) {
        const error = await parseErrorResponse(
          response,
          'Failed to fetch AOP project details'
        );
        throw error;
      }

      const result = await response.json();
      return result.data;
    },
    staleTime: 30000,
  });
};

export type { AOPProjectDetail, AOPProjectYear, LinkedProposal, BudgetSummary };

