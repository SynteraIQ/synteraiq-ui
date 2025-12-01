/**
 * Approvals API hooks with proper type safety
 * 
 * This file demonstrates the recommended pattern for API integration:
 * 1. Import generated types from OpenAPI
 * 2. Create typed hooks with React Query
 * 3. Handle loading, error, and data states
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseErrorResponse } from '@/src/features/platform/common/utils/error-handler';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import { buildPlaybookEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

import type { paths, components } from '../model/generated-types';
import { Approval, ApprovalListItem } from '../model/types';

// Use local Approval type which has more comprehensive fields than generated ApprovalResponse
// Generated ApprovalResponse can be used for backend transformation if needed
type GeneratedApprovalResponse = components['schemas']['ApprovalResponse'];

// Define custom types for API responses not fully covered in generated types
interface ApprovalsMetadata {
  departments: string[];
  statuses: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  stages: string[];
  time_ranges: Array<{
    value: string;
    label: string;
  }>;
  summary: {
    total_approvals: number;
    total_requested: number;
    total_available: number;
    avg_days_pending: number;
  };
}

interface ApprovalsListParams {
  page?: number;
  page_size?: number;
  department?: string; // Legacy support
  department_id?: string; // New: UUID for department
  status?: string;
  search?: string;
  priority?: string;
  category?: string;
  cross_util_type?: string;
  time_range?: string;
  my_approvals?: boolean;
}

// Use standardized response type
type ApprovalsListResponse = PaginatedListResponse<Approval>;

// Enhanced approval list response from backend API
interface EnhancedApprovalsListResponse {
  success: boolean;
  data: ApprovalListItem[];
  message: string;
  timestamp: string;
}

// Helper function to convert backend response to Approval format
const convertApprovalListItem = (item: any): Approval => {
  // Backend now returns flat proposal data (no nesting)
  return {
    id: item.id,
    proposal_id: item.id,
    project_name: item.aop_project_name,
    workflow_run_id: item.workflow_run_id,
    step_id: item.step_id || item.step_run_id,
    proposal_name: item.name || 'Unknown',
    department: item.department_name || '',
    amount: item.amount || 0,

    // Amount display
    amount_display: item.amount_display,
    amount_in_inr: item.amount,
    amount_abs: item.amount_abs,
    amount_display_value: item.amount_display_value,
    amount_currency_unit: item.amount_currency_unit,

    // Status
    status: item.status,
    statusLabel: item.status_display,
    statusSemantic: item.status_semantic,
    priority: item.priority || 'medium',
    priority_display: item.priority_display,

    // Urgency
    is_overdue: item.is_urgent || false,

    // No workflow progress in list (get from detail endpoint)
    current_step: undefined,
    total_steps: undefined,
    progress_percentage: undefined,

    // Metadata
    next_approver: undefined,
    requester_name: item.requester_name || item.submitted_by_name,
    request_date: item.submitted_at || item.created_at,
    due_date: undefined,
    submitted_at: item.submitted_at,
    days_pending: 0,
    budget_available: undefined,
    current_stage: undefined,
    current_step_name: undefined,
    description: item.description,
    created_at: item.created_at,
    step_run_id: undefined,
    step_name: undefined,
    
    // Proposal details
    proposal_details: {
      proposal_id: item.id,
      proposal_no: item.proposal_no,
      category: item.category || '',
      category_display: item.category_label || '',
      budget_available: item.budget_available ?? 0,
      budget_available_display: item.budget_available_display || 'N/A',
      budget_available_abs: item.budget_available_abs,
      budget_available_display_value: item.budget_available_display_value,
      budget_available_currency_unit: item.budget_available_currency_unit,
      budget_requested: item.amount || 0,
      budget_requested_display: item.amount_display,
      budget_requested_abs: item.amount_abs,
      budget_requested_display_value: item.amount_display_value,
      budget_requested_currency_unit: item.amount_currency_unit,
      budget_allocated_display: item.budget_allocated_display,
      budget_reserved_display: item.budget_reserved_display,
      cross_util_type: item.cross_util_type,
      aop_project_id: item.aop_project_id,
      aop_project_name: item.aop_project_name,
      aop_project_no: item.aop_project_no,
      wbs_number: item.wbs_number,
      department_id: item.department_id,
      department_name: item.department_name,
      // Dynamic fallback: Indian fiscal year ends in March (Apr-Dec = next year, Jan-Mar = current year)
      fiscal_year: item.fiscal_year || (() => { const now = new Date(); return now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear(); })(),
      cost_breakdown: item.cost_breakdown,
      total_capex: item.total_capex || 0,
      total_capex_abs: item.total_capex_abs,
      total_capex_display_value: item.total_capex_display_value,
      total_capex_currency_unit: item.total_capex_currency_unit,
      total_opex: item.total_opex || 0,
      total_opex_abs: item.total_opex_abs,
      total_opex_display_value: item.total_opex_display_value,
      total_opex_currency_unit: item.total_opex_currency_unit,
      total_cost: item.total_cost || 0,
      total_cost_abs: item.total_cost_abs,
      total_cost_display_value: item.total_cost_display_value,
      total_cost_currency_unit: item.total_cost_currency_unit,
      justification: item.justification,
      payback_roi: item.payback_roi,
      notes_for_approval: item.notes_for_approval,
      attachment_count: item.attachment_count || 0,
    },
    
    // TAT metrics
    tat_metrics: item.tat_display ? {
      total_elapsed_days: 0,
      business_days: 0,
      days_at_current_stage: 0,
      sla_status: 'on_track',
      sla_percentage: 0,
      target_days: 0,
      tat_display: item.tat_display,
    } : null,
  };
};

/**
 * Hook to fetch approvals metadata (filter options)
 */
export const useApprovalMetadata = () => {
  const { playbookSlug } = usePlaybookRoute();

  return useQuery<ApprovalsMetadata>({
    queryKey: ['approvals', 'metadata', playbookSlug],
    enabled: !!playbookSlug,
    queryFn: async () => {
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'approvals', 'metadata');
      const response = await fetchClient(endpoint);

      if (!response.ok) {
        throw new Error('Failed to fetch approvals metadata');
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000,   // Keep in cache for 10 minutes
    retry: false,              // Don't retry on failure
  });
};

/**
 * Hook to fetch approvals list with filters
 */
export const useApprovalList = (params: ApprovalsListParams = {}) => {
  const { playbookSlug } = usePlaybookRoute();
  const queryKey = ['approvals', 'list', playbookSlug, params];

  return useQuery<ApprovalsListResponse>({
    queryKey,
    enabled: !!playbookSlug,
    queryFn: async () => {
      // Use common utility to build query params
      const queryParams = buildQueryParams({
        page: params.page,
        page_size: params.page_size,
        department: params.department, // Legacy support
        department_id: params.department_id, // New: UUID for department
        status: params.status,
        search: params.search,
        priority: params.priority,
        category: params.category,
        cross_util_type: params.cross_util_type,
        time_range: params.time_range,
        my_approvals: params.my_approvals,
        sort_by: 'started_at',
        sort_order: 'desc'
      });

      // Build slug-based endpoint: /playbooks/{playbook_slug}/approvals/search
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'approvals', 'search');
      const response = await fetchClient(`${endpoint}?${queryParams}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }
      
      const result = await response.json();

      // Use standardized parser
      const parsed = parseListResponse<unknown>(result, params.page, params.page_size);

      // Always convert items to handle both old and new response structures
      // The convertApprovalListItem function handles both formats
      const items = (parsed.items || []).map(convertApprovalListItem);

      return {
        ...parsed,
        items
      };
    },

    // Smart polling for pending approvals
    refetchInterval: (query) => {
      const data = query.state.data;

      // Check if any approvals are pending action
      const hasPendingApprovals = data?.items?.some(approval => {
        const status = approval.status as string;
        return status === 'pending' ||
               status === 'pending_approval' ||
               status === 'submitted' ||
               status === 'on_hold' ||
               status === 'onhold';
      });

      // Poll every 3 seconds if pending, otherwise stop
      return hasPendingApprovals ? 3000 : false;
    },

    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
  });
};

/**
 * Hook to approve/reject/hold/release an approval using unified workflow endpoint
 *
 * CRITICAL: This uses the NEW unified workflow-based approval flow
 * API Format: POST /api/v1/workflows/runs/{run_id}/steps/{step_id}/action
 * Body: { action: "approve" | "reject" | "hold" | "release", comment: "...", reason: "..." }
 */
export const useApprovalAction = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation({
    mutationFn: async ({
      approvalId,       // Keep for backward compatibility
      workflow_run_id,  // 🆕 REQUIRED for workflow-based approval
      step_id,          // 🆕 REQUIRED for step identification
      action,
      reason,
      comment,
      ...additionalFields
    }: {
      approvalId: string;
      workflow_run_id?: string;  // 🆕 From approval object
      step_id?: string;           // 🆕 From approval object
      action: 'approve' | 'reject' | 'hold' | 'release';
      reason?: string;
      comment?: string;
      [key: string]: any;
    }) => {

      // 🆕 NEW: Use unified workflow-based endpoint for ALL actions
      if (workflow_run_id && step_id) {
        console.log('🚀 Sending approval action to unified workflow endpoint:', {
          workflow_run_id,
          step_id,
          action
        });

        // Build unified workflow endpoint (fetchClient adds /api/v1/ prefix automatically)
        const endpoint = `/workflows/runs/${workflow_run_id}/steps/${step_id}/action`;

        // Build request body with all fields
        const requestBody: Record<string, any> = {
          action: action,  // 🆕 Action type in body
          comment: comment || reason || '',
          reason: reason || comment || ''
        };
        
        // Include project_selections if provided (for cross-utilization approvals)
        if (additionalFields.project_selections) {
          requestBody.project_selections = additionalFields.project_selections;
        }
        
        const response = await fetchClient(
          endpoint,
          {
            method: 'POST',
            body: JSON.stringify(requestBody),
          }
        );

        if (!response.ok) {
          const error = await parseErrorResponse(
            response,
            `Failed to ${action} approval`
          );
          throw error;
        }

        return response.json();
      }

      // FALLBACK: Use old endpoint if workflow info missing
      console.warn('⚠️  Using legacy approval endpoint (missing workflow info)');

      const requestBody: Record<string, any> = {};

      if (reason) {
        requestBody.reason = reason;
      } else if (comment) {
        requestBody.reason = comment;
      }

      Object.keys(additionalFields).forEach(key => {
        if (additionalFields[key] !== undefined) {
          requestBody[key] = additionalFields[key];
        }
      });

      // Build slug-based endpoint: /playbooks/{playbook_slug}/approvals/{approvalId}/{action}
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'approvals', `${approvalId}/${action}`);
      const response = await fetchClient(endpoint, {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const error = await parseErrorResponse(response, `Failed to ${action} approval`);
        throw error;
      }

      return response.json();
    },
    onSuccess: (_data, variables) => {
      // Invalidate and refetch approvals list
      queryClient.invalidateQueries({ queryKey: ['approvals'] });

      // Invalidate proposals list to refresh proposal status after approval actions
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });

      // Invalidate workflow details to refresh workflow steps
      if (variables.workflow_run_id) {
        queryClient.invalidateQueries({ queryKey: ['workflow', 'detail', variables.workflow_run_id] });
        queryClient.invalidateQueries({ queryKey: ['workflow-running-status', variables.workflow_run_id] });
      }

      // Also invalidate by approvalId for backward compatibility
      if (variables.approvalId) {
        queryClient.invalidateQueries({ queryKey: ['workflow', 'detail', variables.approvalId] });
      }
    },
  });
};

/**
 * Combined hook for approvals page
 * This provides all data and actions needed for the approvals list
 */
export const useApprovalsPage = (filters: ApprovalsListParams = {}) => {
  const metadata = useApprovalMetadata();
  const approvals = useApprovalList(filters);
  const approvalAction = useApprovalAction();
  
  return {
    // Metadata for filters
    metadata: metadata.data,
    isLoadingMetadata: metadata.isLoading,
    metadataError: metadata.error,
    
    // Approvals list
    approvals: approvals.data?.items || [],
    totalApprovals: approvals.data?.total || 0,
    currentPage: approvals.data?.page || 1,
    totalPages: approvals.data?.total_pages || 1,
    isLoadingApprovals: approvals.isLoading,
    approvalsError: approvals.error,
    
    // Actions
    approveItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'approve', reason, ...additionalFields }),
    rejectItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'reject', reason, ...additionalFields }),
    holdItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'hold', reason, ...additionalFields }),
    releaseItem: (id: string, reason?: string, additionalFields?: Record<string, any>) => 
      approvalAction.mutate({ approvalId: id, action: 'release', reason, ...additionalFields }),
    isProcessingAction: approvalAction.isPending,
    
    // Refetch functions
    refetchMetadata: metadata.refetch,
    refetchApprovals: approvals.refetch,
  };
};

// Backward compatibility aliases (deprecated - use standardized names above)
export const useApprovalsMetadata = useApprovalMetadata;
export const useApprovalsList = useApprovalList;