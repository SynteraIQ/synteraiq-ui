/**
 * Approvals API hooks with proper type safety
 * 
 * This file demonstrates the recommended pattern for API integration:
 * 1. Import generated types from OpenAPI
 * 2. Create typed hooks with React Query
 * 3. Handle loading, error, and data states
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseErrorResponse } from '@/src/shared/utils/error-handler';
import { parseListResponse, PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
import { buildQueryParams } from '@/src/shared/utils/pagination-utils';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';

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
  department?: string;
  status?: string;
  search?: string;
  priority?: string;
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

// Helper function to convert ApprovalListItem to existing Approval format
const convertApprovalListItem = (item: any): Approval => {
  // Handle both old and new response structures
  const proposalDetails = item.proposal_details || item.proposal;
  const workflowContext = item.workflow_context || item.workflow;

  // Generate unique ID for each approval item
  // Use workflow_run_id + proposal_id combination for uniqueness
  const workflowRunId = workflowContext?.workflow_run_id || item.workflow_run_id;
  const proposalId = proposalDetails?.id || item.id;
  const uniqueId = item.id && item.id !== proposalId
    ? item.id
    : workflowRunId
      ? `${proposalId}_${workflowRunId}`
      : proposalId;

  return {
    id: uniqueId,
    proposal_id: proposalId,
    project_name: proposalDetails?.aop_project_name || undefined,
    workflow_run_id: workflowRunId,
    step_id: item.step_id || item.step_run_id,  // 🆕 For approval API
    proposal_name: proposalDetails?.name || proposalDetails?.proposal_name || 'Unknown',
    department: proposalDetails?.department_name || '',
    amount: proposalDetails?.amount || 0,

    // Enhanced amount display fields
    amount_display: proposalDetails?.amount_display || proposalDetails?.budget_requested_display,
    amount_in_inr: proposalDetails?.amount || proposalDetails?.budget_requested,

    // Status fields
    status: proposalDetails?.status || item.status,
    statusLabel: proposalDetails?.status_display || proposalDetails?.status_label || item.status_label,
    statusSemantic: proposalDetails?.status_semantic || item.status_semantic,
    priority: proposalDetails?.priority || item.priority || 'medium',
    priority_display: proposalDetails?.priority_display || item.priority_display,

    // Timeout and urgency
    is_overdue: proposalDetails?.is_urgent || item.sla_status === 'breached',

    // Progress tracking
    current_step: workflowContext?.current_step_id || proposalDetails?.current_step || undefined,
    total_steps: workflowContext?.total_steps || proposalDetails?.total_steps || undefined,
    progress_percentage: workflowContext?.progress_percentage || proposalDetails?.progress_percentage,

    // Approval hierarchy
    next_approver: item.next_approver,

    // Existing fields
    requester_name: proposalDetails?.requester_name || proposalDetails?.submitted_by_name,
    request_date: proposalDetails?.submitted_at || proposalDetails?.created_at || item.submission_date,
    due_date: item.due_date,
    submitted_at: proposalDetails?.submitted_at || item.submission_date,
    days_pending: item.days_pending || 0,
    budget_available: proposalDetails?.budget_available,
    current_stage: proposalDetails?.workflow_stage,
    current_step_name: workflowContext?.current_step_name || proposalDetails?.current_step_name || item.step_name,
    description: proposalDetails?.description,
    created_at: proposalDetails?.created_at || proposalDetails?.submitted_at || item.submission_date,
    step_run_id: item.step_run_id,
    step_name: workflowContext?.current_step_name || item.step_name,
    
    // Enhanced proposal details
    proposal_details: proposalDetails ? {
      proposal_id: proposalDetails.id || proposalDetails.proposal_id,
      proposal_no: proposalDetails.proposal_no,
      category: proposalDetails.category || '',
      category_display: proposalDetails.category_label || proposalDetails.category_display || proposalDetails.category || '',
      budget_available: proposalDetails.budget_available || 0,
      budget_available_display: proposalDetails.budget_available_display || '₹0',
      budget_requested: proposalDetails.amount || proposalDetails.budget_requested || 0,
      budget_requested_display: proposalDetails.amount_display || proposalDetails.capex_display || proposalDetails.budget_requested_display || '₹0',
      aop_project_id: proposalDetails.aop_project_id,
      aop_project_name: proposalDetails.aop_project_name,
      aop_project_no: proposalDetails.aop_project_no,
      wbs_number: proposalDetails.wbs_number,
      department_id: proposalDetails.department_id,
      department_name: proposalDetails.department_name,
      fiscal_year: proposalDetails.fiscal_year || new Date().getFullYear(),
      cost_breakdown: proposalDetails.cost_breakdown,
      total_capex: proposalDetails.total_capex || 0,
      total_opex: proposalDetails.total_opex || 0,
      total_cost: proposalDetails.total_cost || 0,
      justification: proposalDetails.justification,
      payback_roi: proposalDetails.payback_roi,
      notes_for_approval: proposalDetails.notes_for_approval,
      attachment_count: proposalDetails.attachment_count || (proposalDetails.has_attachments ? 1 : 0),
    } : null,
    
    // TAT metrics
    tat_metrics: proposalDetails?.tat_metrics || (proposalDetails?.tat_display ? {
      total_elapsed_days: item.days_pending || 0,
      business_days: item.days_pending || 0,
      days_at_current_stage: item.days_pending || 0,
      sla_status: item.sla_status || 'on_track',
      sla_percentage: item.sla_percentage || 0,
      target_days: 0,
      tat_display: proposalDetails.tat_display,
    } : (item.days_pending !== undefined ? {
      total_elapsed_days: item.days_pending || 0,
      business_days: item.days_pending || 0,
      days_at_current_stage: item.days_pending || 0,
      sla_status: item.sla_status || 'on_track',
      sla_percentage: item.sla_percentage || 0,
      target_days: 0,
    } : null)),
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
        department: params.department,
        status: params.status,
        search: params.search,
        priority: params.priority,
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

        const response = await fetchClient(
          endpoint,
          {
            method: 'POST',
            body: JSON.stringify({
              action: action,  // 🆕 Action type in body
              comment: comment || reason || '',
              reason: reason || comment || ''
            }),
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